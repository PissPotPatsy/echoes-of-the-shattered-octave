// ============================================================
//  objective131 — Phase 131: the current objective on the compass.
//
//  The owner, 3 Dec 2026: "I want current objectives to show up on the compass."
//  js/compass97.js already marks the people who give quests (gold diamonds, pale-blue discs). It cannot tell which of them
//  comes next. This module knows the main road of Book One step by step, from the story's own flags (js/data.js, js/game.js),
//  and puts ONE mark on the compass for it: a white star with a gold rim, larger than the diamonds, with its name beside
//  the compass on a phone. When the place is on another map the star points at the door that leads there.
//
//    1  meet Old Harrow at the North Gate             (no flag yet)
//    2  Lyra Ashgrove, Cooper's Row                   until lyra_met
//    3  Old Harrow opens the North Gate               until gate_open
//    4  Kaelen Vance's hut                            until kaelen_met
//    5  the coil, in Depot Three in the quarry        until you carry the coil
//    6  back to Kaelen with the coil                  until coil_done
//    7  the shaft gate to the Root-vault              until rite_started (Hearthday)
//    8  the Siphon Casing                             until bore_broken (the coil seated, the room held)
//    9  the North Gate, where the Kestrel's line is   until escaped
//  After Book One's Part Two the compass keeps its quest-giver marks as before; no star is invented for later steps.
//
//  Nothing is saved, no flag is written, nothing is drawn from chance. The star follows UPG.questMarkers (Options > "Map
//  Objective Markers"), as the other marks do.
// ============================================================
'use strict';

const OBJ131 = (() => {
  const TX = {
    harrow1: 'Old Harrow, at the North Gate', lyra: 'Lyra Ashgrove, Cooper\'s Row', harrow2: 'Old Harrow: the North Gate',
    kaelen: 'Kaelen Vance\'s hut', coil: 'The coil, in Depot Three', kaelen2: 'Kaelen, with the coil', shaft: 'The shaft gate to the Root-vault',
    bore: 'The Siphon Casing', gate: 'The North Gate: the Kestrel\'s line',
    spoken: 'Your objective, {0}, is {1}, about {2} paces.',
  };
  const tr = (s) => { try { if (typeof STORY_I18N !== 'undefined' && STORY_I18N.translate) { const o = STORY_I18N.translate(s); if (typeof o === 'string' && o) return o; if (o && typeof o.t === 'string') return o.t; } } catch (e) { /* English */ } return s; };
  const on = () => typeof UPG === 'undefined' || UPG.questMarkers !== false;
  const has = (id) => { try { return typeof G !== 'undefined' && typeof G.has === 'function' && !!G.has(id); } catch (e) { return false; } };
  const st = { key: '', at: -1e9, mapId: '', mark: null, portals: new Map() };

  // the step the story is on: { map, find(entity) | x,y, label }
  function step() {
    if (typeof G === 'undefined' || !G.flags) return null;
    const f = G.flags;
    if (f.escaped || f.part3 || f.part4 || f.book_one_done) return null;
    const npc = (id, map, label) => ({ map, find: (e) => e && e.kind === 'npc' && e.id === id && !e.dead, label });
    if (f.greening) return { map: 'oakhaven', x: 23.5, y: 1.5, label: TX.gate };
    if (f.rite_started) return { map: 'rootvault', find: (e) => e && e.use === 'bore', label: TX.bore };
    if (f.coil_done) return { map: 'quarry', portalTo: 'rootvault', label: TX.shaft };
    if (has('coil')) return npc('kaelen', 'clearing', TX.kaelen2);
    if (f.kaelen_met) return { map: 'quarry', find: (e) => e && e.kind === 'item' && e.item === 'coil' && !e.dead && !e.taken, label: TX.coil };
    if (f.gate_open) return npc('kaelen', 'clearing', TX.kaelen);
    if (f.lyra_met) return npc('harrow', 'oakhaven', TX.harrow2);
    if (f.met_harrow) return npc('lyra', 'lyra_house', TX.lyra);
    return npc('harrow', 'oakhaven', TX.harrow1);
  }

  function portalsOf(id) {
    let p = st.portals.get(id); if (p) return p;
    p = []; const m = G.maps && G.maps[id];
    if (m && m.cells) for (let i = 0; i < m.cells.length; i++) { const c = m.cells[i]; if (c && c.portal && typeof c.portal.map === 'string' && c.portal.map !== id) p.push({ x: (i % m.w) + 0.5, y: ((i / m.w) | 0) + 0.5, to: c.portal.map, c }); }
    if (m && m.cells) st.portals.set(id, p);
    return p;
  }
  const passable = (c) => { if (!c.locked) return true; if (c.locked === '__never') return false; try { return !!(G.flags && G.flags[c.locked]) || has(c.locked); } catch (e) { return false; } };
  // the first door on the shortest way (in doors) from one map to another
  function wayTo(from, to) {
    const seen = new Set([from]); let frontier = portalsOf(from).filter((p) => passable(p.c)).map((p) => ({ first: p, id: p.to }));
    for (let depth = 0; depth < 8 && frontier.length; depth++) {
      const next = [];
      for (const fr of frontier) {
        if (fr.id === to) return fr.first;
        if (seen.has(fr.id)) continue; seen.add(fr.id);
        for (const p of portalsOf(fr.id)) if (!seen.has(p.to) && passable(p.c)) next.push({ first: fr.first, id: p.to });
      }
      frontier = next;
    }
    // a locked door on the way still shows the way (the gate before Harrow opens it, the shaft before the pass)
    const direct = portalsOf(from).find((p) => p.to === to);
    return direct || null;
  }

  // the star for the map you stand in: { x, y, label, via } or null
  function mark() {
    if (typeof G === 'undefined' || !G.map || !G.player || !on()) return null;
    const t = Number.isFinite(G.time) ? G.time : 0;
    const s = step(); const key = s ? s.label + '|' + s.map : '';
    if (key === st.key && G.mapId === st.mapId && t - st.at < 1 && t >= st.at) return st.mark;
    st.key = key; st.at = t; st.mapId = G.mapId; st.mark = null;
    if (!s) return null;
    if (G.mapId === s.map) {
      if (s.find) { const e = (G.ents || []).find(s.find); if (e && !e.hidden) st.mark = { x: e.x, y: e.y, label: s.label, via: false }; }
      else if (s.portalTo) { const p = portalsOf(G.mapId).find((q) => q.to === s.portalTo); if (p) st.mark = { x: p.x, y: p.y, label: s.label, via: false }; }
      else st.mark = { x: s.x, y: s.y, label: s.label, via: false };
    } else if (G.maps) {
      const p = wayTo(G.mapId, s.map); if (p) st.mark = { x: p.x, y: p.y, label: s.label, via: true };
    }
    return st.mark;
  }
  const norm = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  function seen() {
    const m = mark(); if (!m || typeof Engine === 'undefined' || !Engine.cam) return null;
    const c = Engine.cam;
    return { ...m, rel: norm(Math.atan2(m.y - c.y, m.x - c.x) - c.dir), d: Math.hypot(m.x - c.x, m.y - c.y) };
  }
  // the star on a compass strip from x0, w wide, centred at y; span radians from the middle to an end
  function drawOn(ctx, x0, y, w, span, size) {
    const m = seen(); if (!m) return null;
    // when the step is a quest giver the compass already marks (js/compass97.js), its diamond is ringed instead of a
    // star drawn over it: the diamond stays as it was, and the ring says this is the one
    let giver = false;
    try { if (!m.via && typeof COMPASS97 !== 'undefined') giver = COMPASS97.targets().some((q) => q.kind !== 'via' && Math.hypot(q.x - m.x, q.y - m.y) < 0.3); } catch (e) { giver = false; }
    if (giver && Math.abs(m.rel) <= span) {
      const gx = x0 + w / 2 + m.rel / span * (w / 2);
      ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(gx, y, (size || 4) + 2.2, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      return m;
    }
    const off = Math.abs(m.rel) > span, mid = x0 + w / 2, x = off ? (m.rel < 0 ? x0 + 4 : x0 + w - 4) : mid + m.rel / span * (w / 2), r = size || 4;
    ctx.save(); ctx.lineWidth = 1; ctx.beginPath();
    if (off) { const sd = m.rel < 0 ? -1 : 1; ctx.moveTo(x + sd * (r + 0.5), y); ctx.lineTo(x - sd * (r - 1.5), y - r + 0.5); ctx.lineTo(x - sd * (r - 1.5), y + r - 0.5); ctx.closePath(); }
    else for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    if (!off) ctx.closePath();
    ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.strokeStyle = '#c8901e'; ctx.stroke();
    ctx.restore();
    return m;
  }
  // the objective in words (for a reader, or a test)
  function spoken() {
    const m = seen(); if (!m) return '';
    const a = Math.abs(m.rel);
    const T = (typeof COMPASS97 !== 'undefined' && COMPASS97.TX) ? COMPASS97.TX : { ahead: 'ahead', aheadL: 'ahead and to the left', aheadR: 'ahead and to the right', left: 'to your left', right: 'to your right', behind: 'behind you' };
    const where = tr(a < 0.35 ? T.ahead : a < 1.15 ? (m.rel < 0 ? T.aheadL : T.aheadR) : a < 2.3 ? (m.rel < 0 ? T.left : T.right) : T.behind);
    return tr(TX.spoken).replace('{0}', tr(m.label)).replace('{1}', where).replace('{2}', Math.max(1, Math.round(m.d)));
  }

  // the bar's compass (js/game.js drawHUD: the strip at x 228, 86 wide, 1.6 radians each way)
  function wire() {
    if (typeof drawHUD === 'function') {
      const _d = drawHUD;
      drawHUD = function () {
        const r = _d.apply(this, arguments);
        try { if (typeof Engine !== 'undefined' && Engine.ctx && typeof VIEW_H === 'number' && typeof G !== 'undefined' && G.state !== 'title' && !(typeof PHONE131 !== 'undefined' && PHONE131.full())) drawOn(Engine.ctx, 228, VIEW_H + 12, 86, 1.6, 4); } catch (e) { /* the compass stays as it was */ }
        return r;
      };
    }
  }
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();

  return { TX, step, mark, seen, drawOn, spoken, _st: st };
})();
if (typeof window !== 'undefined') window.OBJ131 = OBJ131;
