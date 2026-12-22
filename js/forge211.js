// ============================================================
//  forge211 — Phase 211: the forge's sounds (the owner, 22 Dec 2026: "yes add the sounds").
//
//  At Jabez's Tempering Brazier & Anvil in Oakhaven and at the tempering brazier on your own hearth (js/upgrades.js: both
//  open the Forge, Enchanting & Brewing panel, renderCrafting):
//    - opening it: two pulls of the bellows into the coals;
//    - Forge Repair: three to five blows of the smith's hammer on the anvil, and then the blade hissing into the water;
//    - the whetstone: stone drawn along the blade;
//    - brewing: the pot bubbling, then poured off.
//  Recordings (sfx/foley/, js/foley209-clips.js; Joseph Sardin's anvil and quenching for BigSoundBank, and the OpenGameArt
//  packs, all CC0; ASSETS.md, "Foley"). No switch (Rulings of 21 Dec: no sound sits behind an option). Until a group is
//  decoded the old sound plays (the hammer on the blade, the swing, the pickup), and the groups are fetched when you
//  arrive on a map that has a forge, so they are ready by the time you use it.
//  The forge is the game's: "Jabez's Tempering Brazier & Anvil" (Jabez Barker the tanner's, renamed in the Rulings of 23
//  Nov, Vol VIII l.2457) and the
//  brazier at your hearth are upgrades, not of the books; the sounds are what a forge sounds like, and no line of the books
//  is changed. [PROPOSED: the bellows are air drawn low, no leather bellows being on hand]
// ============================================================
'use strict';

const FORGE211 = (() => {
  const GROUPS = ['anvil', 'quench', 'bellows', 'whet', 'brew', 'pour'];
  const S = { opened: 0, repairs: 0, whets: 0, brews: 0, recorded: 0, fallback: 0, warmed: 0 };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('forge211: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const F = () => (typeof FOLEY209 !== 'undefined' ? FOLEY209 : null);
  const timers = new Set();
  function later(ms, f) { const t = setTimeout(() => { timers.delete(t); try { f(); } catch (e) { warnOnce('later', e); } }, ms); timers.add(t); }
  // play a group now; true if a recording sounded
  function play(g, gain) { try { const f = F(); const ok = !!(f && f.play(g, gain ? { gain } : null)); if (ok) S.recorded++; return ok; } catch (e) { warnOnce('play', e); return false; } }
  function ready(g) { try { const f = F(); return !!(f && f.ready(g)); } catch (e) { return false; } }
  function lastDur() { try { const f = F(); return f && f.lastDur ? f.lastDur() : 0; } catch (e) { return 0; } }

  // opening the forge: two pulls of the bellows (the second as the first sighs out)
  function open() {
    S.opened++;
    if (!play('bellows')) return false;
    later(900, () => play('bellows', 0.85));
    return true;
  }
  // Forge Repair: the hammer, then the quench as the last blow's ring dies
  function repair() {
    S.repairs++;
    if (!play('anvil')) { S.fallback++; warm(); return false; }
    const d = lastDur() || 2.8;
    later(Math.max(400, (d - 0.25) * 1000), () => play('quench'));
    return true;
  }
  function whet() { S.whets++; if (play('whet')) return true; S.fallback++; warm(); return false; }
  function brew() {
    S.brews++;
    if (!play('brew')) { S.fallback++; warm(); return false; }
    const d = lastDur() || 1.8;
    later(Math.max(300, (d - 0.4) * 1000), () => play('pour'));
    return true;
  }
  function warm() { try { const f = F(); if (f && typeof Audio_ !== 'undefined' && Audio_.ctx) { f.warm(GROUPS); S.warmed++; } } catch (e) { warnOnce('warm', e); } }
  // a map with a forge on it: Oakhaven (Jabez's anvil) and your house on Cooper's Row (the hearth)
  function hasForge(m) { try { return !!(m && m.ents ? m.ents : (typeof G !== 'undefined' && G.ents) || []).some((e) => e && e.use === 'house_forge'); } catch (e) { return false; } }

  // the bellows sound only where there are coals: at Jabez's anvil or your hearth's brazier (not the workbench table),
  // within reach, when the panel opens (not when it is re-drawn after an action, nor on the way back from the reeds)
  function atCoals() {
    try {
      const p = Engine.cam;
      return (G.ents || []).some((e) => e && e.use === 'house_forge' && e.sprite !== 'table' && Math.hypot(e.x - p.x, e.y - p.y) < 2.5);
    } catch (e) { return false; }
  }
  try {
    if (typeof renderCrafting === 'function') {
      const _rc = renderCrafting;
      renderCrafting = function () {
        const wasOpen = typeof G !== 'undefined' && (G.openPanel === 'craft' || G.openPanel === 'reeds');
        const r = _rc.apply(this, arguments);
        try { if (!wasOpen && typeof G !== 'undefined' && G.openPanel === 'craft' && atCoals()) open(); } catch (e) { warnOnce('open', e); }
        return r;
      };
    }
  } catch (e) { warnOnce('wrap', e); }
  try {
    if (typeof loadMap === 'function') {
      const _lm = loadMap;
      loadMap = function () { timers.forEach(clearTimeout); timers.clear(); const r = _lm.apply(this, arguments); try { if (hasForge({ ents: G.ents })) warm(); } catch (e) { warnOnce('load', e); } return r; };
    }
  } catch (e) { warnOnce('wrapLoad', e); }

  return { GROUPS, open, repair, whet, brew, warm, hasForge, atCoals, stats: () => Object.assign({}, S, { pending: timers.size }) };
})();
if (typeof window !== 'undefined') window.FORGE211 = FORGE211;
