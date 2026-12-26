// ============================================================
//  callings127b — Phase 141: the callings, part three (127b), the Flambeau Penitent. The design is
//  story/Game Layer/Phase 127 - The callings, part two (design, for the builder).md §3.3 (rank and intent),
//  §3.4 (the second landings' rules the scenes read) and §5 (the lines); the record is
//  story/Game Layer/Phase 141 - The Flambeau Penitent (record).md. The calling registers in Phase 126's table
//  (CALLINGS126.register) for the Penitent, and the scenes call its hooks by name: church55's gate (the third
//  choice) and its column, rite43's song (the first answer) and its pumps, touches75's lid (the rest spared).
//  The Catalogue Clerk's own second landings (the design's §3.4) are owned here too, and 127's archivist
//  registration reads them: clerkMarks and MARKS (the Bell Yard's boards, the Cloister's tapes), boardAppend
//  (C3, on the board's own card) and reliefQuest/reliefDone (the Malting line, C1 and C2). Everything here is
//  [PROPOSED] unless a line says it is the book's.
//
//  THE SIGHT (radius 10): who is who in the Church's column, as the book stages it — the Inquisitor and the
//    censer (MS 2303), the herald's seal, the choir's gorget (MS 2263), the sisters' collar (MS 2836), and the
//    Flambeaux's glass-fire (both modules). No panel, no numbers on screen.
//  THE ACTES: "Fall in behind the fire" at the gate (P2), the first stave answered in the Rite (P7), rest under
//    the lid spared (P8), and a Quarry-Hand's shorter pump stroke (R1).
//  Not saved: the tail's place; the flags are small integers, brought back into range on every load (sanitize()).
//  No random numbers, never Engine.render, no clock moved from drawing code.
// ============================================================
'use strict';

const CALLINGS127B = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const C = () => CALLINGS126;
  const hasG = () => typeof G !== 'undefined' && G && G.player && G.flags && G.map;
  const F = () => (G && G.flags) || {};
  const fmt = (t, ...a) => String(t).replace(/\{(\d+)\}/g, (m, i) => (a[+i] != null ? a[+i] : m));
  const say = (t, cls, ms) => { try { msg(String(t).replace(/<i>/g, ''), cls || '', ms || 5200); } catch (e) { /* cosmetic */ } };
  const warned = {};
  const warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; console.warn('callings127b: ' + k + ' failed', e); } };
  const calling = () => { try { return G.player.cls && G.player.cls.id; } catch (e) { return null; } };
  const bump = (flag) => { try { G.flags[flag] = 1; } catch (e) { warnOnce('flag', e); } };

  // ================================================================ the words (§5 of the design)
  const TX = {
    first: S('You stand still and see them the way you were taught to: who walks first, who carries, and where every hood is turned.'),
    fallIn: S('Fall in behind the fire, eyes down, as you did for eleven years'),
    fallInBody: S('You go down to the road and wait in the gate\'s shadow. The choir passes, and the Flambeaux either side of it, and you step in a pace behind the last stave, eyes on the road, as a bearer walks. Nobody turns. The Pure Note walks where it likes, and you walk inside it.'),
    staveAnswered: S('A stave of glass-fire turns toward you. You know what it means, and you answer it as a bearer does: eyes down, palms open, a half-step back into the line. The stave turns back to the road.'),
    restSpared: S('You have slept under the Pure Note in a dozen parishes. You sleep under it now.'),
    atSquare: S('At the square you step out of the line and into the crowd before the herald unrolls the warrant. Nobody in red looks round. Old Harrow, at the gatehouse, saw you go by, and does not say anything at all.'),
    reliefAsk: S('You fall in beside him and say it the Office\'s way: Form Nine, the line every twenty minutes, name, age, trade, and a second clerk at the door. He looks at your hands, which have ink in the right places, and goes in for his tea.'),
    reliefYes: S('Relieve him on the line'),
    reliefNo: S('Not today'),
    reliefTalk: S('Ask him about the line'),
    believed: S('The clerk comes back from the front door and counts the benches. "Sent on to transit," you tell him, "per the warrant." He believes you. He writes it down.'),
    pumpArm: S('You take the handle\'s stroke on your own arm, so it does not pull him back.'),
    reliefJournal: S('I held the line at the Relief Station for ninety seconds. Nobody was noticed.'),
    clerkBack: S('The clerk comes back to his line and takes up his book again.'),
    journal: S('I know the Church from inside: who walks first, who carries, what a stave turned toward you means. For a while I can walk among them and not be looked at.'),
  };
  // the Board's line, for the Bell Yard and the Cloister decals (the second landing's mark)
  const boardEntry = S('Entry {0}, in the Whisper-Grove run.');
  const boardLine = (n) => fmt(boardEntry, String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','));

  // ================================================================ the sight (§3.3)
  const INK = '#7a5a3a', GOLD = '#e8b048', RED = '#b04830', PALE = '#fff0c0', GORGET = '#e8c860', COLLAR = '#c8c8c8', FLAME = '#ffd070';
  // the Inquisitor is the furnace-crane (church55's _p55 'crane'/'crane2', rite43's _r43 'crane', the ignatius npc);
  // his censer is its own figure and carries only the arc; the choir is the sixteen deacons, the Flambeaux the six
  // proctors, and the sisters are rite43's own 'sis0'/'sis1' (a sprite check alone would mark the whole crowd)
  const RANK = (e) => {
    if (!e || e.hidden || e.dead) return null;
    const sp = String(e.sprite || ''), q = String(e._p55 || ''), r = String(e._r43 || '');
    if (q === 'cens') return 'censer';
    if (q === 'crane' || q === 'crane2' || r === 'crane' || e.id === 'ignatius') return 'inquisitor';
    if (sp === 'herald') return 'herald';
    if (sp === 'deacon') return 'choir';
    if (sp === 'sis0' || sp === 'sis1' || r === 'sis0' || r === 'sis1') return 'sisters';
    if (sp === 'proctor') return 'flambeaux';
    return null;
  };
  // the Catalogue Clerk's marks (§3.4, sight only): the Bell Yard's own name-boards and the Cloister's cloak-peg.
  // The boards are decos and carry no _screen under the 3D view, so they are free targets, projected like the ranks.
  function clerkMarks(add) {
    if (!hasG()) return;
    for (const e of G.ents) {
      if (!e || e.hidden) continue;
      if (e.use === 'p31_board') add({ e, kind: 'board', free: true });
      else if (String(e.sprite || '') === 'cloaks') add({ e, kind: 'tapes', free: true });
    }
  }
  function targets(add) {
    if (!hasG()) return;
    // free: the figures are decos, and a deco carries no _screen under the 3D view; the draws project the body
    for (const e of G.ents) { const k = RANK(e); if (k) add({ e, kind: k, free: true }); }
  }
  const px = (g, x, y, w, h, col, a) => { try { g.px(Math.round(x), Math.round(y), w, h, col, a); } catch (e) { /* the HUD is gone */ } };
  // where a body is on the screen: its sprite's rect if the view has one, else the projection of a point at height z
  function at(g, t, z) {
    const e = t.e; if (!e) return null;
    if (t.s) return { x: Math.round((t.s.x0 + t.s.x1) / 2), y: Math.round(t.s.y0 + (t.s.y1 - t.s.y0) * 0.5), h: t.s.y1 - t.s.y0, s: t.s };
    let p = null; try { p = g.toView(e.x, e.y, z); } catch (err) { p = null; }
    if (!p) return null;
    const x = Math.round(p.x), y = Math.round(p.y), d = p.depth;
    if (!(x > -8 && x < (typeof VW === 'number' ? VW : 320) + 8 && y > -8 && y < 150 + 8)) return null;
    try { if (!g.visiblePt(x, y, d)) return null; } catch (err) { /* no depth buffer */ }
    return { x, y, h: 14, proj: true };
  }
  // the Inquisitor: one red-gold pip, ringed, over the head
  function drawInquisitor(g, t, fade, rec) {
    const p = at(g, t, 1.75); if (!p) return false;
    const x = p.x, y = p.y - (p.proj ? 1 : 6), a = fade * 0.95;
    px(g, x - 1, y - 1, 5, 5, INK, a); px(g, x, y, 3, 3, GOLD, a); px(g, x + 1, y + 1, 1, 1, RED, a);
    rec.x = x; rec.y = y;
    return true;
  }
  // the censer: the arc dotted under the hand, and no pip (the crane wears that)
  function drawCenser(g, t, fade, rec) {
    const p = at(g, t, 1.62); if (!p) return false;
    const x = p.x, y = p.y, a = fade * 0.9;
    for (let k = 0; k < 5; k++) px(g, x - 6 - k * 2, y + 7 + (k & 1), 1, 1, GOLD, a * (0.8 - k * 0.12));
    rec.x = x; rec.y = y;
    return true;
  }
  // the herald: a small sunburst seal on a ribbon, white-gold (MS 2303)
  function drawHerald(g, t, fade, rec) {
    const p = at(g, t, 1.7); if (!p) return false;
    const x = p.x, y = p.y - (p.proj ? 1 : 7), a = fade * 0.95;
    px(g, x - 2, y, 5, 1, INK, a); px(g, x, y + 1, 3, 2, PALE, a); px(g, x + 1, y - 1, 1, 4, PALE, a); px(g, x, y + 3, 3, 1, RED, a);
    rec.x = x; rec.y = y;
    return true;
  }
  // the choir: a gold gorget dot at the throat (MS 2263)
  function drawChoir(g, t, fade, rec) {
    const p = at(g, t, 1.38); if (!p) return false;
    const x = p.x, y = p.y, a = fade * 0.9;
    px(g, x, y, 1, 1, GORGET, a); rec.x = x; rec.y = y;
    return true;
  }
  // the sisters: a gold collar tick on grey (MS 2836)
  function drawSisters(g, t, fade, rec) {
    const p = at(g, t, 1.42); if (!p) return false;
    const x = p.x, y = p.y, a = fade * 0.85;
    px(g, x - 1, y, 3, 1, COLLAR, a); rec.x = x; rec.y = y;
    return true;
  }
  // the Flambeaux: the cage's flame, 3 px of white-gold flicker over amber, with an iron line when grounded
  function drawFlambeaux(g, t, fade, rec) {
    const p = at(g, t, 2.05); if (!p) return false;
    const h = p.h, x = p.x, y = p.y - (p.proj ? 1 : 5);
    const ph = (typeof G.tod === 'number' ? G.tod : 0) * 997 + (t.e && t.e.y ? t.e.y : 0);
    const fl = 0.7 + 0.3 * Math.abs(Math.sin(ph * 6.283));
    const a = fade * fl;
    px(g, x - 1, y, 3, 2, FLAME, a); px(g, x, y - 1, 1, 1, PALE, a); px(g, x - 1, y + 2, 3, 1, RED, a * 0.8);
    let stopped = false; try { const st = typeof CHURCH55 === 'object' && CHURCH55.state ? CHURCH55.state() : null; stopped = !!(st && !st.run); } catch (e) { /* no column */ }
    if (stopped) for (let k = 0; k < Math.min(12, h / 4); k++) px(g, x, y + 3 + k * 4, 1, 2, INK, a * 0.7);
    rec.x = x; rec.y = y;
    return true;
  }
  // the household board (Bell Yard, Cloister): the entry number where the book gives one, a blank line for the rest
  const DIGITS = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
  const BOOK = { renn: 40101, aye: 39802, salk: 40991 };   // MS 4510, 4556, 4560
  function drawBoard(g, t, fade, rec) {
    const p = at(g, t, 1.25); if (!p) return false;
    const n = String((t.e && t.e.board && BOOK[t.e.board]) || '');
    const w = /^\d{4,6}$/.test(n) ? 2 + n.length * 4 : 12;
    const x0 = p.x - (w >> 1), y = p.y - (p.proj ? 10 : 9), a = fade * 0.9;
    px(g, x0 - 1, y - 1, w + 2, 7, INK, a); px(g, x0, y, w, 5, PALE, a);
    if (/^\d{4,6}$/.test(n)) {
      let cx = x0 + 1;
      for (const ch of n) { const f = DIGITS[ch]; if (!f) continue; for (let i = 0; i < 15; i++) if (f[i] === '1') px(g, cx + (i % 3), y + 1 + Math.floor(i / 3), 1, 1, INK, a); cx += 4; }
    } else px(g, x0 + 2, y + 2, w - 4, 1, RED, a * 0.8);   // no entry: a blank line
    rec.x = x0 + (w >> 1); rec.y = y + 2;
    return true;
  }
  // the Cloister's name-tapes: nine red collar ticks and one collar with holes (Book One ch. 20)
  function drawTapes(g, t, fade, rec) {
    const p = at(g, t, 1.15); if (!p) return false;
    const y = p.y, x0 = p.x - 10, a = fade * 0.9;
    for (let i = 0; i < 10; i++) {
      const x = x0 + i * 2;
      if (i === 9) { px(g, x, y, 1, 3, INK, a); px(g, x + 1, y, 1, 3, INK, a); px(g, x, y + 1, 2, 1, '#20161a', a * 0.9); }
      else px(g, x, y, 1, 2, RED, a);
    }
    rec.x = x0 + 9; rec.y = y;
    return true;
  }
  // the Clerk at the Malting queue: "Relieve him on the line" — E on him as Clerk opens a card; choosing it
  // takes his place at the trestle (p127_relief 1) and he walks for the front door. After ninety seconds he
  // is back (p127_relief 2); while he is gone the yard's notice is never taken. The book's option (c).
  // C3: the household's entry appended to the board's own card, for the Clerk only
  function boardAppend(e) {
    if (!hasG() || calling() !== 'archivist' || !e || e.use !== 'p31_board') return '';
    const n = BOOK[e.board]; return n ? boardLine(n) : '';
  }
  function reliefQuest(talk) {
    if (!hasG() || calling() !== 'archivist' || Number(F().p127_relief) > 0) return null;
    const choices = [
      { t: TX.reliefYes, f: () => {
        const f = F();
        f.p127_relief = 1; f.p127_reliefT = 0;
        try { journal('main', TX.reliefJournal); } catch (e) { warnOnce('journal', e); }
        return null;
      } },
      { t: TX.reliefNo, f: () => null },
    ];
    if (typeof talk === 'string' && talk) choices.push({ t: TX.reliefTalk, f: () => talk });   // the talk he still offers
    return { text: TX.reliefAsk, choices };
  }
  function reliefDone(dt) {
    const f = F();
    if (Number(f.p127_relief) !== 1) return false;
    f.p127_reliefT = (Number(f.p127_reliefT) || 0) + Math.max(0, Math.min(0.25, Number(dt) || 0));
    if (f.p127_reliefT < 90) return false;
    let told = 0; try { told = Number(MALTING61.toldCount()) || 0; } catch (e) { told = 0; }
    let here = false; try { here = G.mapId === ((typeof MALTING61 === 'object' && MALTING61.YARD) || 'p61_yard'); } catch (e) { here = false; }
    if (told >= 4) {   // C2: enough of the benches told, and he believes the transit warrant
      f.p127_relief = 3; f.p127_believed = 1;
      if (here) say(TX.believed, '', 7000);
    } else {
      f.p127_relief = 2;
      if (here) say(TX.clerkBack, '', 6000);
    }
    return true;
  }
  C().register('penitent', {
    radius: 10,
    targets,
    draw: { inquisitor: drawInquisitor, censer: drawCenser, herald: drawHerald, choir: drawChoir, sisters: drawSisters, flambeaux: drawFlambeaux },
    lines: { first: TX.first },
  });
  // the Clerk's clock, read from the archivist's own registration (js/callings127.js): the relief's ninety
  // seconds, and the believed visit ending when the yard is left
  function clerkTick(dt) {
    try {
      let yard = 'p61_yard'; try { if (typeof MALTING61 === 'object' && MALTING61.YARD) yard = MALTING61.YARD; } catch (e) { /* name */ }
      reliefDone(dt);   // ninety seconds of play; the lines are said only while you are in the yard
      if (Number(F().p127_relief) === 3 && G.mapId !== yard) F().p127_relief = 2;   // believed for one visit
    } catch (e) { warnOnce('relief', e); }
  }

  // ================================================================ the acts (§3.3, §3.4)
  // Act 1, the gate: the third card, "Fall in behind the fire" (P2)
  function gateChoice(go, x, y) {
    if (!hasG() || calling() !== 'penitent') return null;
    return { t: TX.fallIn, f: () => {
      bump('p127_tail');
      if (!F().p127_j) { F().p127_j = 1; try { journal('main', TX.journal); } catch (e) { warnOnce('journal127', e); } }
      try { if (Engine.cam && typeof x === 'number' && typeof y === 'number') { Engine.cam.x = x; Engine.cam.y = y; Engine.cam.dir = Math.PI / 2; } } catch (e) { warnOnce('place', e); }   // south, down the Greenroot road
      say(TX.fallInBody, '', 8000);
      try { if (typeof go === 'function') go(); } catch (e) { warnOnce('gateGo', e); }
      try { if (typeof AUDIT54 === 'object') AUDIT54.log('column'); } catch (e) { warnOnce('audit', e); }
    } };
  }
  // Act 1's second beat (P5): at the square, before the warrant card, the line plays and you are set down at
  // the crowd's edge (21.0, 18.0); the warrant, the Legionnaires, the chapel and the well-house are untouched
  function squareLanding() {
    const f = F();
    if (calling() !== 'penitent' || f.p127_tail !== 1) return false;   // only if you fell in and kept your place
    try { if (Engine.cam) { Engine.cam.x = 21.0; Engine.cam.y = 18.0; } } catch (e) { warnOnce('square', e); }
    say(TX.atSquare, '', 6500);
    return true;
  }
  // heard while in the line: you lost your place (the design's p127_tail becomes 2)
  function losePlace() {
    const f = F();
    if (f.p127_tail !== 1) return false;
    f.p127_tail = 2;
    return true;
  }

  // the column's place: a pace behind the last stave, from the staging's own length (the last rank's row + 1)
  const columnTail = () => {
    try { const rows = CHURCH55.COLUMN.map((c) => Number(c[2]) || 0); return Math.max.apply(null, rows) + 1.0; } catch (e) { return 8.3; }
  };
  const tailPlace = (head) => (Number(head) - columnTail());

  // Act 2, the procession: the first stave answered, once a game (P7); r43_strikes does not rise for it
  function answerStave() {
    if (!hasG() || calling() !== 'penitent') return false;
    const f = F();
    if (f.p127_stave) return false;
    f.p127_stave = 1;
    say(TX.staveAnswered, '', 6000);
    return true;
  }

  // Act 3, under the lid: rest in town is whole, once (P8); the rest's wrappers read this
  function lidSpared() { return hasG() && calling() === 'penitent'; }
  function restOnce() {
    const f = F();
    if (f.p127_lid || !lidSpared()) return false;
    f.p127_lid = 1;
    say(TX.restSpared, '', 6000);
    return true;
  }

  // a Quarry-Hand's own arm takes the handle's stroke, so the hold is shorter (R1)
  function pumpMul() { return calling() === 'quarry' ? 0.6 : 1; }
  function pumpStarted() {
    if (!hasG() || calling() !== 'quarry' || F().p127_pump) return false;
    F().p127_pump = 1; say(TX.pumpArm, '', 5000); return true;
  }

  // ================================================================ the save
  // The flags are small integers; a hand-edited or old save is brought back into range on every load (a value
  // out of range reads as not yet done). p127_reliefT is the relief's seconds, 0..90.
  const RANGE = { p127_tail: 2, p127_stave: 1, p127_lid: 1, p127_pump: 1, p127_j: 1, p127_relief: 3, p127_believed: 1 };
  function sanitize() {
    if (typeof G === 'undefined' || !G || !G.flags) return;
    const f = G.flags;
    for (const k of Object.keys(RANGE)) {
      if (!(k in f)) continue;
      const v = Number(f[k]);
      f[k] = Number.isInteger(v) && v >= 0 && v <= RANGE[k] ? v : 0;
    }
    if ('p127_reliefT' in f) {
      const t = Number(f.p127_reliefT);
      f.p127_reliefT = Number.isFinite(t) ? Math.max(0, Math.min(90, t)) : 0;
    }
  }
  if (typeof loadMap === 'function') {
    const _l = loadMap;
    loadMap = function () { const r = _l.apply(this, arguments); try { sanitize(); } catch (e) { warnOnce('sanitize', e); } return r; };
  }

  return { TX, TEXTS, sanitize, boardAppend, clerkMarks, clerkTick, MARKS: { board: drawBoard, tapes: drawTapes }, targets, gateChoice, tailPlace, squareLanding, losePlace, reliefQuest, reliefDone, answerStave, lidSpared, restOnce, pumpMul, pumpStarted, RANK };
})();
if (typeof window !== 'undefined') window.CALLINGS127B = CALLINGS127B;
