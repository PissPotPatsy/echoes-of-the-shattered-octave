// ============================================================
//  rooms137 — rooms of their own height (Phase 137, 4 Dec 2026)
//
//  The owner, 30 Nov: "each ceiling doesn't just have to be at character height it can vary for more depth and to make
//  things more interesting"; HANDOVER item 6, "a roof that changes height from room to room inside one place". The
//  engine now draws a ceiling per cell (map.ceilH, js/maps.js; both views, js/engine.js and js/r3d21.js). This module
//  gives two places of Book One the rooms the manuscript describes. Every height is [PROPOSED]; what each room is, and
//  that one is tall and another low, is the book's:
//
//  The Cloister of the Lost Choir (MS l. 4678-4680, 4708, 5324): the choir-room "went back forty feet", "high and narrow
//    with a barrel ceiling of plastered lath"; the Aegis, "nine feet of Office ironwork", stands in its alcove "head
//    bowed under the barrel ceiling". Before this every room of the Cloister was one storey, and the Aegis (drawn 1.35
//    tall) stood up through its ceiling. The choir-room and the alcove are raised; the vestry, a small room behind a
//    tumbler lock, stays low; the doorways keep a doorway's height.
//  The Malting, Relief Station Nineteen (MS l. 4874, 4966, 5100, 5124): "a long brick range"; Pressing Room I "the old
//    malt-store ... well lit by two high windows"; the kiln floor's malt-hoist beam; and the archive, "a long low room
//    under the kiln". The press room is the tallest, the clerks' hall and the registration room are raised, and the
//    Tuning Room archive stays the long low room it is.
//
//  Switch GFX.rooms137 (Options -> Graphics & access, "Rooms of their own height"): off gives back every room at one
//  storey, exactly as before. Part of the art (on in every preset; GFX.plain() turns it off). Nothing is saved.
// ============================================================
'use strict';

const ROOMS137 = (() => {
  if (typeof GFX !== 'undefined') {
    if (GFX.rooms137 === undefined) GFX.rooms137 = true;
    if (!Array.isArray(GFX.ART)) GFX.ART = [];
    if (!GFX.ART.includes('rooms137')) GFX.ART.push('rooms137');
    if (Array.isArray(GFX.FX) && !GFX.FX.includes('rooms137')) GFX.FX.push('rooms137');
  }
  const on = () => typeof GFX === 'undefined' || GFX.rooms137 !== false;
  // each place: [x0, y0, x1, y1, height] in order (a later rect wins), and the face where a ceiling steps down
  const PLACES = {
    cloister: {
      edge: 't_greymarble',
      rooms: [
        [1, 1, 18, 14, 2.3],      // the choir-room and the Aegis's alcove: high, under the barrel ceiling [PROPOSED 2.3]
        [1, 11, 4, 14, 1.2],      // the vestry [PROPOSED 1.2]
        [5, 12, 5, 12, 1.2],      // its door keeps a doorway's height
      ],
    },
    malting: {
      edge: 't_house',
      rooms: [
        [1, 6, 8, 16, 1.4],       // registration [PROPOSED 1.4]
        [10, 1, 19, 14, 1.7],     // the clerks' hall [PROPOSED 1.7]
        [21, 1, 28, 8, 1.4],      // the Registrar-General's office [PROPOSED 1.4]
        [21, 10, 28, 20, 2.4],    // Pressing Room I, the old malt-store with its two high windows [PROPOSED 2.4]
        // the Tuning Room archive (10-19, 16-20) and the doorways are left at one storey: "a long low room"
      ],
    },
  };
  function apply(m) {
    if (!m || !PLACES[m.id]) return false;
    const P = PLACES[m.id], want = on();
    const had = !!m.ceilH;
    if (!want) { if (had && m._r137) { m.ceilH = null; delete m.ceilEdgeTex; delete m._r137; return true; } return false; }
    if (m._r137 && m.ceilH) return false;
    m.ceilH = null;
    for (const [x0, y0, x1, y1, z] of P.rooms) m.setCeil(x0, y0, x1, y1, z);
    m.ceilEdgeTex = P.edge; m._r137 = true;
    return true;
  }
  // the place in view, after the switch: drawn again from where you stand
  function refresh() {
    if (typeof G === 'undefined' || !G || !G.map || !PLACES[G.mapId]) return;
    if (!apply(G.map)) return;
    try { const cam = Object.assign({}, Engine.cam); Engine.setMap(G.map); Object.assign(Engine.cam, cam); } catch (e) { /* next load */ }
    try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { /* no 3D view */ }
  }
  if (typeof buildAllMaps === 'function') {
    const _b = buildAllMaps;
    buildAllMaps = function () { const maps = _b.apply(this, arguments); try { for (const id in PLACES) apply(maps[id]); } catch (e) { /* the rooms keep one storey */ } return maps; };
  }
  if (typeof loadMap === 'function') {
    const _l = loadMap;
    loadMap = function (id) { try { if (typeof G !== 'undefined' && G && G.maps && G.maps[id]) apply(G.maps[id]); } catch (e) { /* as built */ } return _l.apply(this, arguments); };
  }
  return { PLACES, apply, refresh, on };
})();
if (typeof window !== 'undefined') window.ROOMS137 = ROOMS137;

// the Options row
if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') (() => {
  const _acc = renderAccessibilityMenu;
  renderAccessibilityMenu = function () {
    const r = _acc.apply(this, arguments);
    try {
      const grid = document.querySelector('#modal-panel .ctl-grid');
      if (grid && !document.getElementById('gfx-rooms137')) {
        const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode('Rooms of their own height '));
        const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = 'a tall hall and a low room under one roof, as the books have them (the Cloister, the Malting)'; label.appendChild(sm);
        const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-rooms137'; b.type = 'button'; b.setAttribute('aria-label', 'Rooms of their own height');
        const sync = () => { b.textContent = GFX.rooms137 !== false ? 'On' : 'Off'; b.setAttribute('aria-pressed', GFX.rooms137 !== false ? 'true' : 'false'); };
        b.onclick = () => { GFX.rooms137 = GFX.rooms137 === false; if (typeof GFX.changed === 'function') GFX.changed(); ROOMS137.refresh(); sync(); };
        sync(); grid.appendChild(label); grid.appendChild(b);
      }
    } catch (e) { /* the menu still opens without the row */ }
    return r;
  };
})();
