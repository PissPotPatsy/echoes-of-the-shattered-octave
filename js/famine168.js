// ============================================================
//  famine168 — Phase 168: the famine graves, and the Pure Note through the walls (ROADMAP R6, P1.2's last two).
//
//  CANON (Book One, MS 849, Aldric to Kaelen): "The orchards went in an hour ... By midwinter we'd eaten the seed-corn. By
//    Candlefast we were boiling harness leather. I buried the Wetherby twins, and the Hale girl, and the miller's three, and
//    eleven more that winter, Kaelen — eleven — in ground so hard the sexton had to burn fires on it". The game's own
//    chronicle of that winter is the sexton's (Orrin Pale, "The Fires on the Ground", the chapel's library pile).
//    The Pure Note: "ordered that the Pure Note be held over the town of Oakhaven without end, by day and by night, until
//    the Rite" (MS 2311); "The choir filed into the Chapel of the Pure Note, still singing, and did not stop ... The note
//    went up out of the empty belfry and settled over Oakhaven like a lid." (MS 2323)
//  BUILT.
//    The graves: seventeen stones beside the chapel, as many as the book counts: the twins in one grave, the Hale girl, the
//      miller's three, and eleven more in a row, the earth round them black where the fires were. [PROPOSED: the place
//      beside the chapel, the stones' look, the twins sharing one.] They stand in every stage of the story.
//    The note through the walls: Phase 55 hums it over the town (0.2) from the Church's coming at sunrise on Dawnday to the
//      Rite or the Greening; now it is heard indoors too, through the walls of every Oakhaven house (0.06), and in the
//      chapel itself, where the choir is singing it, full (0.3). Same note, 528.
//  Phase 177: the graves now stand in the burying ground js/graves177.js lays (its switch, GFX.graves177); with that
//    switch off, they stand here beside the chapel as Phase 168 placed them.
//  No switch: the graves are the town's own history and stand always (transient: never saved); the note follows the sound
//  settings like Phase 55's. No random numbers.
// ============================================================
'use strict';

const FAMINE168 = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    twins: S('The Wetherby twins, in one grave. The winter the orchards went.'),
    hale: S('The Hale girl. The winter the orchards went.'),
    miller: S('The miller\'s three, side by side, the stones no bigger than loaves.'),
    eleven: S('Eleven more stones in a row, from the same winter. The earth round them is black: the ground was so hard the sexton burned fires on it to dig.'),
  };
  const OAK = 'oakhaven';
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('famine168: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };

  // ---------------------------------------------------------------- the stones' pictures
  const pack = (r, g, b, a) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  function paint(name, w, h, fn) {
    if (typeof Engine === 'undefined' || !Engine.sprites || Engine.sprites[name] || !Engine.addSprite) return;
    const d = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); if (c) d[y * w + x] = pack(c[0], c[1], c[2], 255); }
    try { Engine.addSprite(name, { w, h, data: d, hs: 1, cx: 0.5, dy: 0 }); } catch (e) { warnOnce('sprite', e); }
  }
  const n = (x, y) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // a headstone: grey, rounded at the top, lichen low down, a line cut across; `wide` for the twins' double stone
  function stone(name, w, h, wide) {
    paint(name, w, h, (x, y) => {
      const cx = (w - 1) / 2, r = wide ? w * 0.48 : w / 2, top = r * (wide ? 0.55 : 1);
      if (y < top) { const dy = (top - y) / top, half = Math.sqrt(Math.max(0, 1 - dy * dy)) * r; if (Math.abs(x - cx) > half) return null; }
      else if (Math.abs(x - cx) > r) return null;
      if (y >= h - 2) return [36, 30, 26];                                       // the black earth at its foot
      const v = 118 + n(x, y) * 26 - (x < 2 || x > w - 3 ? 22 : 0);
      if (y > h * 0.7 && n(x * 3, y) > 0.6) return [v * 0.62, v * 0.72, v * 0.5];  // lichen
      if (Math.abs(y - h * 0.42) < 0.6 && Math.abs(x - cx) < r * 0.5) return [v * 0.55, v * 0.55, v * 0.58];   // the cut line
      return [v, v, v * 1.04];
    });
  }
  function paintAll() { stone('p168_stone', 12, 18, false); stone('p168_twins', 20, 16, true); stone('p168_small', 8, 11, false); }

  // ---------------------------------------------------------------- the graves, beside the chapel (east of it)
  // [x, y, sprite, scale, label]
  const GRAVES = [
    [55.85, 5.3, 'p168_twins', 0.42, 'twins'],
    [56.6, 5.3, 'p168_stone', 0.38, 'hale'],
    [57.05, 5.4, 'p168_small', 0.26, 'miller'], [57.35, 5.4, 'p168_small', 0.26, 'miller'], [57.65, 5.4, 'p168_small', 0.26, 'miller'],
  ];
  for (let i = 0; i < 11; i++) GRAVES.push([55.85 + (i % 4) * 0.6, 6.4 + Math.floor(i / 4) * 1.0, 'p168_stone', 0.32, 'eleven']);
  // Phase 177 (js/graves177.js) moved the graves into a burying ground of their own; with its switch off they stand here
  function place(m) {
    if (typeof GRAVES177 !== 'undefined' && GRAVES177.on()) return 0;
    if (!m || m.id !== OAK || m.entities.some((e) => e && e._p168)) return 0;
    paintAll();
    let k = 0;
    for (const [x, y, sprite, scale, t] of GRAVES) {
      const c = m.get(x | 0, y | 0); if (c) continue;   // never into a wall
      m.entities.push({ kind: 'deco', sprite, x, y, scale, solid: false, radius: 0.08, label: TX[t], transient: true, _decor: true, _p168: 1 });   // (_decor: story content, like the notice boards)
      k++;
    }
    return k;
  }

  // ---------------------------------------------------------------- the note through the walls
  let oakIndoor = null;   // the rooms whose door opens on Oakhaven (and the rooms behind them)
  function indoorSet() {
    if (oakIndoor || !hasG() || !G.maps) return oakIndoor;
    const s = new Set(), q = [];
    const out = (id) => { const m = G.maps[id], r = []; if (m && m.cells) for (const c of m.cells) if (c && c.portal && c.portal.map) r.push(c.portal.map); return r; };
    for (const id in G.maps) { const m = G.maps[id]; if (m && !m.outdoor && out(id).includes(OAK)) { s.add(id); q.push(id); } }
    while (q.length) { const id = q.shift(); for (const nb of out(id)) { const m = G.maps[nb]; if (m && !m.outdoor && !s.has(nb) && !/vestry|undercroft|depot|underhedge|arena/.test(nb)) { s.add(nb); q.push(nb); } } }
    oakIndoor = s; return s;
  }
  let humming = 0;
  function note() {
    if (!hasG() || typeof Audio_ === 'undefined' || !Audio_.hum) return;
    const f = G.flags, held = !!f.church_come && !f.rite_started && !f.greening && G.state !== 'title';
    const set = indoorSet();
    const lvl = held && set && set.has(G.mapId) ? (G.mapId === 'chapel' ? 0.3 : 0.06) : 0;
    if (lvl || humming) { try { Audio_.hum(lvl, 528, 'p168_note'); } catch (e) { warnOnce('hum', e); } humming = lvl; }
  }

  function wire() {
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { if (hasG() && G.mapId === OAK) place(G.map); } catch (e) { warnOnce('place', e); } return r; };
    }
    if (typeof update === 'function') {
      const _u = update;
      update = function () { const r = _u.apply(this, arguments); try { note(); } catch (e) { warnOnce('note', e); } return r; };
    }
  }
  wire();
  return { TX, TEXTS, GRAVES, place, note, indoorSet };
})();
if (typeof window !== 'undefined') window.FAMINE168 = FAMINE168;
