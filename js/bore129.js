// ============================================================
//  bore129 — Phase 129: the Carrow Bore, hung.
//
//  The owner, 30 Nov 2026: the Bore made to loom as the book has it, and
//  "each ceiling doesn't just have to be at character height it can vary for
//  more depth and to make things more interesting".
//
//  Book One (full manuscript):
//    l. 1771  "a chamber the size of the Chapel of the Pure Note ... Its walls were root ... rising out of the dark
//             below and away into the dark above."
//    l. 1775  "The Carrow Bore hung in the middle of it on its chains. Its head was buried in the Root to the collar,
//             turning, turning, and where it went in, the Root bled. Green-gold glass welled out of the wound in a slow
//             thick stream and ran down into the channels cut in the platform floor"
//    l. 1817  "a drum of brass and glass on the bore's collar, where the head met the shaft"
//    l. 2966  "The wall of it curved up and over them like the inside of a bell"
//    l. 2970  "Down here it was a machine the size of a barn, and its head was buried in the wall of the Root to the collar"
//    l. 2998  "the casing platform, ten feet from the bore's collar, where the chain-drums came down"
//
//  What this does, and nothing else:
//    - the Root-vault's roof goes from one storey to CEIL (map.ceilZ, which the engine and the 3D view already honour;
//      one height for the whole place: the engine has no roof that changes from room to room).
//    - the Bore's old painting stood 2.2 storeys under a one-storey roof, its whole screw showing. The new sprite
//      'p129_bore' is made in code from that same painting: the works above the lower collar at twice the detail
//      (the screw is not drawn: it is in the Root), four chains from the works up to the roof, and green-gold glass
//      welling at the foot, which glows. It reaches from the floor to the roof.
//    - where it stands, its name, what using it does, the Rite: all untouched.
//
//  [PROPOSED] the roof's height (3.4 storeys; the book gives no figure), four chains, the glass as a mound at the foot.
//
//  Its own switch, GFX.boreHung: off in the Original preset, on in the others (built once, nothing per frame). Off is
//  the Root-vault exactly as it was. No dice anywhere (hashed noise only); nothing is saved.
// ============================================================
'use strict';

const BORE129 = (() => {
  const TEXTS = [];
  const S = (t) => (TEXTS.push(t), t);
  const TX = {
    optLabel: S('The Carrow Bore on its chains'),
    optHint: S('the Root-vault\'s high roof, and the Bore hung from it'),
  };
  const FLAG = 'boreHung', NAME = 'p129_bore';
  const CEIL = 3.4;                              // storeys, floor to roof [PROPOSED]
  const OLD = { sprite: 'bore', scale: 2.2, glow: 0.5 };    // js/maps.js, buildRootVault
  const GLOW = 0.85;                             // "lit ... by the green glow coming up from below" (l. 1767): the works read from across the casing
  const GEOM = { k: 2, cut: 150, srcH: 220, body: 300, chain: 125, wound: 22 };   // filled in by paint() from the painting's own size

  const warned = {};
  const warnOnce = (k, e) => { if (!warned[k]) { warned[k] = 1; try { console.warn('bore129 ' + k, e); } catch (x) { /* none */ } } };
  try {
    if (typeof GFX !== 'undefined') {
      if (GFX.FX && !GFX.FX.includes(FLAG)) GFX.FX.push(FLAG);
      if (typeof PRESETS !== 'undefined' && PRESETS.keep) PRESETS.keep(FLAG); else if (GFX[FLAG] === undefined) GFX[FLAG] = false;
    }
  } catch (e) { /* no GFX: a tool's page */ }
  const sw = () => typeof GFX !== 'undefined' && !!GFX[FLAG];
  const hasG = () => typeof G !== 'undefined' && !!G;

  // ================================================================ the art (made once, from the Bore's own painting)
  // <painter>
  // src: the old painting as Uint32Array (ABGR), sw by sh. Returns { w, h, data, emit, geom }.
  function paintBore(src, sw, sh) {
    const K = 2, CUT = Math.round(sh * 150 / 220), CHAIN = Math.round(CUT * K * 125 / 300), WOUND = Math.round(CUT * K * 22 / 300);
    const W = sw * K, BH = CUT * K, H = CHAIN + BH;
    const out = new Uint32Array(W * H), emit = new Uint8Array(W * H);
    const rgb = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    const hash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const at = (x, y) => (x < 0 || y < 0 || x >= sw || y >= sh) ? 0 : ((src[y * sw + x] >>> 24) < 128 ? 0 : (src[y * sw + x] | 0xff000000) >>> 0);
    // 1. the works, above the lower collar, at twice the detail (Scale2x: no new colours, edges kept)
    for (let y = 0; y < CUT; y++) for (let x = 0; x < sw; x++) {
      const P = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
      let e0 = P, e1 = P, e2 = P, e3 = P;
      if (C === A && C !== D && A !== B) e0 = A;
      if (A === B && A !== C && B !== D) e1 = B;
      if (D === C && D !== B && C !== A) e2 = C;
      if (B === D && B !== A && D !== C) e3 = D;
      const o = (CHAIN + y * 2) * W + x * 2;
      out[o] = e0; out[o + 1] = e1; out[o + W] = e2; out[o + W + 1] = e3;
    }
    // lit from below by the glass: the lowest fifth of the works takes a little green
    const litRows = Math.round(BH * 0.22);
    for (let y = H - litRows; y < H; y++) { const k = 0.3 * ((y - (H - litRows)) / litRows); for (let x = 0; x < W; x++) { const v = out[y * W + x]; if (!v) continue; const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255; out[y * W + x] = rgb(Math.round(r + (120 - r) * k), Math.round(g + (170 - g) * k), Math.round(b + (56 - b) * k)); } }
    // 2. the chains: four, straight up to the roof. Each starts where the painting has iron to hang from.
    const topOf = (cx) => { for (let y = CHAIN; y < H; y++) { let n = 0; for (let x = cx - 3; x <= cx + 3; x++) if (x >= 0 && x < W && out[y * W + x]) n++; if (n >= 5) return y; } return CHAIN; };
    const IRON = [rgb(26, 25, 30), rgb(52, 50, 58), rgb(84, 82, 92), rgb(122, 120, 132)];
    const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) out[y * W + x] = c; };
    function chain(cx) {
      const end = topOf(cx) + 3;
      for (let k = 0, y0 = -2; y0 < end; k++, y0 += 9) {
        if (k % 2 === 0) {            // a link seen face-on: an oval ring, 9 wide and 13 tall
          for (let j = 0; j < 13; j++) {
            const y = y0 + j, half = (j === 0 || j === 12) ? 2 : (j === 1 || j === 11) ? 3 : 4;
            for (let dx = -half; dx <= half; dx++) {
              const edge = Math.abs(dx) >= half - 1 || j <= 1 || j >= 11;
              if (!edge) continue;
              put(cx + dx, y, dx <= -half + 1 && j > 1 && j < 11 ? IRON[3] : dx >= half - 1 ? IRON[0] : (j <= 1 ? IRON[2] : IRON[1]));
            }
          }
        } else {                      // a link seen edge-on: a bar, 3 wide
          for (let j = 0; j < 13; j++) { const y = y0 + j; put(cx - 1, y, IRON[2]); put(cx, y, IRON[1]); put(cx + 1, y, IRON[0]); }
        }
      }
    }
    const xs = [Math.round(W * 18.5 / 108), Math.round(W * 46 / 108), Math.round(W * 62 / 108), Math.round(W * 89.5 / 108)];
    for (const cx of xs) chain(cx);
    // 3. the wound: green-gold glass welling round the collar, thick and smooth, with a lit skin
    const GLASS = [rgb(232, 244, 150), rgb(168, 206, 70), rgb(112, 160, 44), rgb(70, 112, 30), rgb(44, 76, 22)];
    const mid = (W - 1) / 2, spread = W * 0.34;
    const swell = (x) => { const i = x >> 4, f = (x & 15) / 16, a = hash(i, 5, 129), c = hash(i + 1, 5, 129); return (a + (c - a) * f * f * (3 - 2 * f) - 0.5) * 5; };   // slow swells, no teeth
    for (let x = 0; x < W; x++) {
      const d = (x - mid) / spread;
      const top = Math.round(WOUND * Math.exp(-d * d * 1.35) + swell(x)); if (top < 2) continue;
      for (let j = 0; j < top; j++) {
        const y = H - 1 - j, depth = top - 1 - j;   // 0 at the surface
        let c = depth === 0 ? 1 : depth <= 3 ? 2 : depth <= 9 ? 3 : 4;
        if (depth <= 1 && hash(x >> 3, 2, 77) < 0.4) c = 0;                 // the skin catches the light in runs
        else if (depth >= 2 && depth <= 5 && hash(x >> 2, y >> 1, 9) < 0.1) c = 1;   // a bead under the skin, here and there
        out[y * W + x] = GLASS[c]; emit[y * W + x] = 1;
      }
    }
    return { w: W, h: H, data: out, emit, geom: { k: K, cut: CUT, srcH: sh, body: BH, chain: CHAIN, wound: WOUND } };
  }
  // </painter>
  function paint() {
    if (typeof Engine === 'undefined' || !Engine.sprites || !Engine.addSprite) return false;
    if (Engine.sprites[NAME]) return true;
    const sp = Engine.sprites[OLD.sprite]; if (!sp || !sp.data) return false;
    try {
      const r = paintBore(sp.data, sp.w, sp.h);
      Engine.addSprite(NAME, { w: r.w, h: r.h, data: r.data, hs: 1, cx: 0.5, dy: 0 });
      if (Engine.setEmissive) Engine.setEmissive(NAME, r.emit);
      Object.assign(GEOM, r.geom);
      return true;
    } catch (e) { warnOnce('paint', e); return false; }
  }

  // ================================================================ the place (idempotent; called whenever the maps may be new)
  function sync(maps) {
    const m = maps && maps.rootvault; if (!m || !m.cells) return;
    const bore = (m.entities || []).find((e) => e && e.use === 'bore');
    const want = sw() && paint();
    let changed = false;
    // (Phase 225) the roof js/ceilings225.js put over it is taken off first and measured again after, or it would hide the chamber's own
    const C = typeof window !== 'undefined' && window.CEIL225; if (C && (want ? m.ceilZ !== CEIL : m._p129 || m.ceilZ === CEIL)) C.undo(m);
    if (want) {
      if (m.ceilZ !== CEIL) {
        if (!m._p129) m._p129 = { ceilZ: m.ceilZ, c0: m.cells[0] };
        m.ceilZ = CEIL;
        // one cell at that height, so the renderer's tallest-point scan never stops early (as the quarry and the dry flume do)
        m.cells[0] = Object.assign({}, m._p129.c0 || { tex: 't_glassrock' }, { top: CEIL });
        changed = true;
      }
      if (bore && bore.sprite !== NAME) { bore.sprite = NAME; bore.scale = CEIL; bore.glow = GLOW; changed = true; }
    } else {
      if (m._p129) { if (m._p129.ceilZ == null) delete m.ceilZ; else m.ceilZ = m._p129.ceilZ; m.cells[0] = m._p129.c0; delete m._p129; changed = true; }
      else if (m.ceilZ === CEIL) { delete m.ceilZ; if (m.cells[0] && m.cells[0].top === CEIL) { const c = Object.assign({}, m.cells[0]); delete c.top; m.cells[0] = c; } changed = true; }
      if (bore && bore.sprite === NAME) { bore.sprite = OLD.sprite; bore.scale = OLD.scale; bore.glow = OLD.glow; changed = true; }
    }
    if (changed && C) { try { C.fit(m); } catch (e) { warnOnce('ceilings', e); } }
    if (changed) { try { if (hasG() && G.map === m && Engine.scanRelief) Engine.scanRelief(m); } catch (e) { warnOnce('scan', e); } }
  }

  // ================================================================ the wiring
  const ROW = ['gfx-boreHung129', TX.optLabel, TX.optHint];
  const word = (on) => { try { return on ? QUARRYWORK127.TX.optOn : CALLINGS126.TX.optOff; } catch (e) { return on ? 'shown' : 'hidden'; } };
  function syncRow() {
    if (typeof document === 'undefined') return;
    const b = document.getElementById(ROW[0]); if (!b) return;
    b.textContent = word(sw()); b.setAttribute('aria-pressed', sw() ? 'true' : 'false'); b.classList.toggle('sel', sw());
  }
  function toggle() {
    GFX[FLAG] = !sw();
    try { if (typeof PRESETS !== 'undefined' && PRESETS.current) GFX.preset = PRESETS.current(); } catch (e) { /* none */ }
    try { if (GFX.changed) GFX.changed(); } catch (e) { /* none */ }
    syncRow();
  }
  function wire() {
    if (typeof buildAllMaps === 'function') { const _b = buildAllMaps; buildAllMaps = function () { const maps = _b.apply(this, arguments); try { sync(maps); } catch (e) { warnOnce('build', e); } return maps; }; }
    for (const fn of ['loadMap', 'restoreGame']) {
      if (typeof window === 'undefined' || typeof window[fn] !== 'function') continue;
      const _f = window[fn];
      window[fn] = function () {
        if (fn === 'loadMap') { try { if (hasG() && G.maps) sync(G.maps); } catch (e) { warnOnce(fn, e); } }   // before the engine reads the place
        const r = _f.apply(this, arguments);
        if (fn !== 'loadMap') { try { if (hasG() && G.maps) sync(G.maps); } catch (e) { warnOnce(fn, e); } }
        return r;
      };
    }
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById(ROW[0])) {
            const lab = document.createElement('span'); lab.className = 'gfx-label'; lab.appendChild(document.createTextNode(ROW[1] + ' '));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = ROW[2]; lab.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = ROW[0]; b.type = 'button'; b.setAttribute('aria-label', ROW[1]);
            b.onclick = () => toggle();
            grid.appendChild(lab); grid.appendChild(b); syncRow();
          }
        } catch (e) { warnOnce('row', e); }
        return r;
      };
    }
    try { if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => { syncRow(); try { if (hasG() && G.maps) sync(G.maps); } catch (e) { warnOnce('change', e); } }); } catch (e) { /* none */ }
    try { if (hasG() && G.maps) sync(G.maps); } catch (e) { /* none */ }
  }
  try { wire(); } catch (e) { console.warn('bore129 failed to wire', e); }

  return { TEXTS, TX, FLAG, NAME, CEIL, OLD, GLOW, GEOM, paintBore, paint, sync, toggle, syncRow, ROW };
})();
if (typeof window !== 'undefined') window.BORE129 = BORE129;
