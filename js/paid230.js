// ============================================================
//  paid230 — Phase 230 (30 Dec 2026): what a player pays for does what it says.
//
//  A perk point, a light-glass shard, a trait chosen at the start: ten of them were shown, chosen and paid for, and nothing in the game ever
//  read them (Lore briefs, "Combat as the code has it", 1.6). The rulings of 30 December, 2: made true, or the point given back.
//
//    made true   the perks Bell-Breaker, Keeper of the Narrow, Cantor's Lung (the returning voice), Heartglass Temper, Grafter's Anatomy (a
//                tonic too); the traits Pitch-Perfect and Hedge-Step; the three settings of light-glass; the whetstone, and Jabez's bench
//    struck      Bore-Smith's Hand, the bleeding in Grafter's Anatomy, the wear of weapons and its repair (nothing ever wore them). An old save
//                is given a perk point for each of the first two, once, and is told so in one line
//    for new characters only   Glass-Sensitive and Heavy Footfalls: true, they would make an old one weaker at a stroke
//
//  In a blow, each is a piece like any other (js/blow230.js), for you and for your co-op partner. The Narrow, the voice, the tonic and the
//  tideline are read where they always were (js/game.js). No dice, no wall clock. Saved: p.new230 (made since this), p.paid230 (given back),
//  p.edge = { w, until } (which blade has an edge on it, and until what hour). [PROPOSED: every number]
//
//  Loaded after every other Song's wrapper: they learn that a Song was paid for by the Voice that went, and it goes in full before a part of it is back.
//  PAID230.toCard(p) · fromCard(card, level, weapons) · songCost(s, p) · hone(p, id) · edge(p, id) · trait(p, id) · SETTING · B
// ============================================================
'use strict';
const PAID230 = (() => {
  const B = { BELL: 0.25, SET: 2, HEAL_EVERY: 1, FOURTH: 4, HOLD: 1, EDGE: 1, EDGE_H: 24, PITCH: 0.2, LOCK: 3, LOUD: 0.8 };
  const TX = {
    one: 'You have a perk point back. {0} never did anything, and is gone.',
    two: 'You have two perk points back. {0} and {1} never did anything, and are gone.',
    smith: 'Bore-Smith\'s Hand', bleed: 'the bleeding in Grafter\'s Anatomy',
    honed: 'You draw the whetstone along the {0}. It will strike a little harder for a day.', blunt: 'There is no edge on that to whet.',
  };
  const has = (p, set, id) => !!(p && p[set] && p[set][id]);
  const trait = (p, id) => has(p, 'disadvantages', id) && !!p.new230;
  const hours = () => (Number(G.day) || 0) * 24 + (Number(G.tod) || 0) * 24;
  const setting = (p, id) => { const s = p && p.weapEnch && p.weapEnch[id]; return (s && s.id) || null; };

  // ---------------------------------------------------------------- an edge
  const edged = (id) => { const w = WEAPONS[id]; return !!w && !w.innate && !w.blunt && !w.ranged && w.type !== 'song'; };
  const edge = (p, id) => { const q = p && p.edge; const left = q && q.w === id ? q.until - hours() : 0; return left > 0 ? Math.min(left, B.EDGE_H) : 0; };   // hours it still has
  function hone(p, id) { if (!edged(id)) return false; p.edge = { w: id, until: hours() + B.EDGE_H }; return true; }

  // ---------------------------------------------------------------- in a blow
  const nth = new WeakMap(), iron = (d) => !!d.armored || !!d.machine || d.own === 'warden' || (!!d.core && !d.nobell);
  const piece = {
    adds({ p, id, e, n }) {
      const d = e.def, s = setting(p, id); let x = 0;
      if (has(p, 'perks', 'bellbreaker') && iron(d)) x += Math.max(1, Math.round(n * B.BELL));
      if ((s === 'mending' && d.cacophony) || s === 'sun' || (s === 'unname' && d.core)) x += B.SET;
      if (edge(p, id) > 0) x += B.EDGE; return x;
    },
    then({ p, id, e }) {
      if (setting(p, id) !== 'unname' || !e.def.core) return;
      const k = (nth.get(e) || 0) + 1; nth.set(e, k); if (k % B.FOURTH === 0 && ARMS12.classify(e) !== 'boss') e.stun = Math.max(e.stun || 0, B.HOLD);
    },
  };
  let mended = { host: -9, guest: -9 };
  const mends = (b) => {   // (every blow that lands, the one that ends it too)
    const who = b.how.by, p = who === 'host' ? G.player : who === 'guest' && PARTNER19.S.pp; if (!p || !(b.n > 0) || !/^(swing|shot)$/.test(b.how.kind) || setting(p, b.how.id) !== 'mending') return;
    if (G.time < mended[who]) mended[who] = -9; if (G.time - mended[who] < B.HEAL_EVERY || !(p.hp > 0)) return; mended[who] = G.time; p.hp = Math.min(p.hpMax, p.hp + 1);
  };

  // ---------------------------------------------------------------- a Song at a fifth less
  const eased = (s, p) => (has(p, 'advantages', 'pitch') && s && s.cost > 0 ? s.cost * B.PITCH : 0);
  const songCost = (s, p) => Math.round((s.cost - eased(s, p || G.player)) * 10) / 10;

  // ---------------------------------------------------------------- old saves
  // (js/upgrades.js ensurePlayerUpgrades has seen to the rest of it: what is read here is a plain object)
  function giveBack(p) {
    if (!p || p.paid230) return; p.paid230 = 1; delete p.weapCond; const L = [];
    if (has(p, 'advantages', 'smith')) L.push(TX.smith); if (p.advantages) delete p.advantages.smith;
    if (has(p, 'perks', 'surgeon')) L.push(TX.bleed);
    if (!L.length) return; p.perkPoints = (p.perkPoints | 0) + L.length;
    msg((L.length > 1 ? TX.two : TX.one).replace('{0}', L[0]).replace('{1}', L[1]), 'good', 9000);
  }

  // ---------------------------------------------------------------- a co-op partner brings his with him
  // On his card (js/partner19.js), as ids. It came over the wire: only what can be had, and no more perks than his level can have bought
  function toCard(p) {
    const on = (o) => Object.keys(o || {}).filter((k) => o[k]), W = {}; for (const id of p.weapons || []) if (setting(p, id)) W[id] = setting(p, id);
    const q = p.edge && edge(p, p.edge.w); return { k: on(p.perks), a: on(p.advantages), s: W, e: q > 0 ? [p.edge.w, Math.ceil(q)] : null };
  }
  function fromCard(card, level, weapons) {
    const c = card && card.paid && typeof card.paid === 'object' ? card.paid : {}, out = { perks: {}, advantages: {}, weapEnch: {}, edge: null };
    const some = (v, list, most, to) => { if (Array.isArray(v)) for (const k of v.slice(0, 12)) if (Object.keys(to).length < most && list.some((q) => q.id === k)) to[k] = true; };
    some(c.k, PERK_LIST, Math.floor(level / 2) + 2, out.perks); some(c.a, CLASS_ADVANTAGES, 2, out.advantages);
    for (const id of weapons) { const s = c.s && typeof c.s === 'object' && Object.prototype.hasOwnProperty.call(c.s, id) && ENCHANTMENTS.find((q) => q.id === c.s[id]); if (s && !WEAPONS[id].innate) out.weapEnch[id] = s; }
    if (Array.isArray(c.e) && weapons.includes(c.e[0]) && edged(c.e[0]) && c.e[1] > 0) out.edge = { w: c.e[0], until: hours() + Math.min(B.EDGE_H, Number(c.e[1]) || 0) };
    return out;
  }

  function wire() {
    BLOW230.piece(piece); BLOW230.listen(mends);
    const _cs = castSong; castSong = function (id) {
      const p = G.player, g = eased(SONGS[id], p); if (!g) return _cs.apply(this, arguments);
      const v = p.voice; p.voice += g; try { return _cs.apply(this, arguments); } finally { if (p.voice >= v + g - 1e-9) p.voice -= g; }   // (lent, so that it can be sung on what it costs; not sung, taken back)
    };
    let lock = 0; const _up = update; update = function () { const r = _up.apply(this, arguments); if (G.player && G.glassLock > lock + 1e-6 && trait(G.player, 'glass_sens')) G.glassLock += B.LOCK; lock = Number(G.glassLock) || 0; return r; };
    const _lit = GEAR114D.poleLit; GEAR114D.poleLit = function () { if (_lit.apply(this, arguments)) return true; const p = G.player; return !!p && !!p.weapons && setting(p, p.weapons[p.weapon]) === 'sun'; };   // (js/lighting.js, js/quiet226.js: as the Lantern-Pole)
    const _rg = restoreGame; restoreGame = function () { const r = _rg.apply(this, arguments); lock = Number(G.glassLock) || 0; giveBack(G.player); return r; };
    const _np = newPlayer; newPlayer = function () { const p = _np.apply(this, arguments); p.new230 = p.paid230 = 1; return p; };
  }
  wire();
  return { toCard, fromCard, B, TX, songCost, hone, edge, edged, trait, setting };
})();
if (typeof window !== 'undefined') window.PAID230 = PAID230;
