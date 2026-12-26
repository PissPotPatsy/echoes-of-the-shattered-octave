// ============================================================
//  settle154 — Phase 154 (the owner, 7 Dec 2026): "ive noticed that fireplaces bounce and objects float so run a game
//  wide check and fix those issues please."
//
//  The fireplaces are js/anim.js's (a hearth stretched up and down eleven times a second; now only its flames move).
//  The floating, found by measuring every placed thing in every map, was of two kinds, and both are settled here:
//
//  1. ON A SLOPE. A thing stands at the ground's height under its middle; where the ground falls away under one side of
//     it (a tree on a hillside, a stone on a bank), that side hangs in the air. 1,670 things did so by more than a
//     sixteenth of a step, oaks by up to nearly half. Each is set down to the lowest ground under its foot (yOff, which
//     lowers), so it stands into the slope as a real one roots into it. Only a fall of up to half a step is settled:
//     more than that is a terrace's edge or a drop, where a thing is meant to stand on the high side (and the chains of
//     the Anchorage, which hang). Things already given a height of their own (yOff), the transient people and props of
//     the crowds (the grass tufts are settled too, as they are laid), and anything that hangs (lamps, signs, washing, birds) are left as they are.
//  2. A PICTURE WITH AIR UNDER IT. Some things' pictures end a few pixels above their foot, so the thing stands on air:
//     a fallen log, a pew, a safe, a map-table, a stove, a winch, a cart. Their pictures are lowered by exactly the empty
//     rows (the sprite's dy, in its own height). The pictures that are meant to hang (lanterns, hooks, windows, boards
//     on walls, hammocks, sap-marks on a trunk) are not on the list.
//
//  Rebuilt the same every build; nothing is saved; no random numbers.
// ============================================================
'use strict';

const SETTLE154 = (function () {
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('settle154: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const MIN = 0.06, MAX = 0.5;
  // things that hang, float on water, or are fixed to walls and posts by design: never settled
  const HANGS = /lamp|lantern|window|sign|banner|bunting|hang|hook|bell|bird|crow|gull|bat\b|moth|cloud|star|wash|net\b|sheaf_fig|chain|link|roller|railpost|rope|raft|boat|kestrel|freighter|packet|breath|board|tally|sapmark|shutter|flowers|ring\b|coat|cradle|hammock|feltsign|tape|niche|chart|disc|reed|book|pencil|kerb|beam|awning/i;
  // pictures that end above their own foot (measured): lowered by their empty rows
  const GROUND_PICS = ['p9_log', 'p16h_safe', 'p94_winch', 'p16k_maptable', 'p16h_cabinet', 'p16k_stove_cold', 'p100_trolley', 'p16k_helm', 'p113_cart', 'p113_tins', 'p16k_board', 'p94_chainend', 'p9p_pew', 'p29_trough', 'p16k_mast', 'p16k_hatch', 'p82b_trap'];

  // standing things whose names would read as hanging ones: a signpost, a lamp-post, the bell-ash tree
  const STANDS = /^(sign|lamp|p91_lamp|p22_bellash|p_reed1|p_reed2|p79_reedrow)$/;
  function settleMap(m) {
    if (!m || !m.entities || !(m.smooth || m.lvls) || typeof m.groundAt !== 'function') return 0;
    let n = 0;
    for (const e of m.entities) {
      if (!e || e._p154c) continue;
      if (typeof e === 'object') e._p154c = 1;
      if (!e.sprite || (e.kind !== 'deco' && e.kind !== 'item') || e.yOff || (e.transient && !e._flora) || e._p148 || (HANGS.test(e.sprite) && !STANDS.test(e.sprite))) continue;
      const g0 = m.groundAt(e.x, e.y), rr = Math.max(0.2, (Number(e.radius) || 0.3) * 0.9);
      let gmin = g0;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; const g = m.groundAt(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr); if (g < gmin) gmin = g; }
      const d = g0 - gmin;
      if (d > MIN && d <= MAX) { e.yOff = +d.toFixed(3); e._p154 = 1; n++; }
    }
    return n;
  }
  function settlePics() {
    if (typeof Engine === 'undefined' || !Engine.sprites) return 0;
    let n = 0;
    for (const name of GROUND_PICS) {
      const sp = Engine.sprites[name]; if (!sp || !sp.data || sp._p154 || sp.dy) continue;
      let low = -1;
      for (let y = sp.h - 1; y >= 0 && low < 0; y--) for (let x = 0; x < sp.w; x++) if ((sp.data[y * sp.w + x] >>> 24) > 40) { low = y; break; }
      sp._p154 = true;
      if (low < 0) continue;
      const gap = sp.h - 1 - low; if (gap < 1) continue;
      sp.dy = +(gap / sp.h * (sp.hs || 1)).toFixed(4);
      n++;
    }
    return n;
  }
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        try { if (maps) for (const id in maps) settleMap(maps[id]); settlePics(); } catch (e) { warnOnce('build', e); }
        return maps;
      };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { settlePics(); if (typeof G !== 'undefined' && G.map) settleMap(G.map); } catch (e) { warnOnce('load', e); } return r; };
    }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { settleMap, settlePics, GROUND_PICS, HANGS, MIN, MAX };
})();
if (typeof window !== 'undefined') window.SETTLE154 = SETTLE154;
