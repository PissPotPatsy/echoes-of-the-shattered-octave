// ============================================================
//  blow230 — Phase 230 (30 Dec 2026): the one place where a blow is dealt.
//
//  Until now fifteen lines in twelve files took health from a foe, each in its own way, and fifteen modules found out that a blow
//  had landed by comparing health before and after. So the number over a foe's head could be less than what it lost, and what a foe
//  with a fight of its own takes of a blow was asked for some blows and not for others.
//
//    hurtEnemy(e, n, how)   the blow is worth n. The opening is counted, then what a foe with a fight of its own takes of it (js/game.js
//                           ownTakes); the health goes, the blow is written down, who listens is told, and it returns what it took.
//                           how: { by: 'host' | 'guest' | 'mate' | 'world', kind: 'swing' | 'shot' | 'bash' | 'song' | 'gear' | 'fire' | 'fall' | 'knee' (what is left, at once),
//                                  w, id, dir, x, y, behind; written here: open }
//    BLOW230.swing(o)       a swing or a shot that has found a foe, by you or your co-op partner: whether it lands, what it is worth, and the
//                           dealing of it. null when it misses, or { n, behind, dull, ... }, which BLOW230.then() takes when the foe still stands
//    BLOW230.open(e, by)    0, or by how much a blow on it counts, because it stands open: its own fight says so (js/fights225.js `open`)
//    BLOW230.mark()         where we are in the list; BLOW230.since(mark): the blows after it, { e, n, how, hp0, state0 }, oldest first
//    BLOW230.lost(mark, e)  what one foe has lost since; BLOW230.foes(mark): every foe struck since, with that, as a Map
//    BLOW230.best(b)        a blow to be seen (gold, and held a moment): at the top of what the weapon can do, or at something that stood open
//    BLOW230.listen(fn)     told of each blow as it lands. It deals none itself, and throws no dice
//    BLOW230.piece({ adds(c), then(c) })   a module of gear signs in: what a piece adds to a swing or a shot of whoever holds it, and what it
//                           does to a foe left standing. c: { p, by, w, id, e, n, base (without the blow from behind), behind, x, y }
//
//  It does not kill, wake, flash, sound or speak: whoever deals the blow does those, in its own order (killEnemy throws the dice for what
//  falls, so when it is called matters). It never calls Math.random. Nothing here is saved.
//  On a co-op guest's page a foe's health comes from the host (js/sync19.js) and nothing passes here: what draws a flinch there compares.
// ============================================================
'use strict';
const BLOW230 = (() => {
  const KEEP = 256, HALF = 1.5, BLOWS = { swing: 1, shot: 1, bash: 1 }, list = [], ears = [], pieces = [];
  let seq = 0;
  const quietly = (fn, no) => { try { return fn(); } catch (err) { try { console.warn('blow230', err); } catch (_) { /* no console */ } return no; } };
  // the fight a foe has of its own (js/fights225.js), or the older four that go by their own word
  const fightOf = (e) => { const d = (e && e.def) || {}; if (d.own && typeof FIGHTS225 !== 'undefined') return FIGHTS225.of(e); return d.office ? OFFICE221 : d.machine ? MACHINES222 : d.church ? CHURCH223 : d.faith ? QUIET224 : null; };
  function open(e, by) {
    if (!e || e.dead || e.hidden || !e.def || e.state !== 'chase') return 0;
    const f = fightOf(e), o = f && f.open ? quietly(() => f.open(e, by), 0) : weak(e); return o === true ? HALF : Number(o) || 0;
  }
  // The weak places the books give to the two that have no such fight. A bell once it is stopped ("The bell made no sound at all. Then he drew
  // back his fist and put it through the grille", Book One, l.1893 to 1895); a proctor with both hands full, or with one of them on its way to
  // the press (l.4515)
  const bell = (e) => !!e.def.core && !e.def.nobell, pro = (e) => typeof PRESS219 !== 'undefined' && PRESS219.isPro(e);
  function weak(e) { return bell(e) ? e.stun > 0 || !!e._p12netEnt : pro(e) ? PRESS219.drawn(e) || PRESS219.holding(e) : 0; }
  function hurt(e, n, how) {
    how = Object.assign({ open: 0 }, how);
    if (n > 0 && BLOWS[how.kind] && (how.open = open(e, how.by)) > 0) n = Math.round(n * how.open);
    if (n > 0 && typeof ownTakes === 'function') n = ownTakes(e, n, how);
    const b = { i: ++seq, e, n, how, hp0: e.hp, state0: e.state };
    e.hp -= n;
    list.push(b); if (list.length > KEEP) list.splice(0, list.length - KEEP);
    for (const fn of ears) quietly(() => fn(b));
    return n;
  }
  const mark = () => seq;
  const since = (m) => list.filter((b) => b.i > m);
  const lost = (m, e) => { let n = 0; for (const b of list) if (b.i > m && b.e === e) n += b.n; return n; };
  const foes = (m) => { const M = new Map(); for (const b of list) if (b.i > m) M.set(b.e, (M.get(b.e) || 0) + b.n); return M; };
  const best = (b) => b.n > 0 && (b.how.open > 0 || (b.how.best > 0 && Math.min(b.how.n0, b.n) >= b.how.best));
  // what the pieces add to a blow of c.n, each in whole numbers, and what they do after it
  const adds = (c) => { let n = 0; if (c.n > 0) for (const q of pieces) { const x = q.adds ? quietly(() => q.adds(c), 0) : 0; if (x > 0) n += Math.max(1, Math.round(x)); } return n; };
  const then = (c) => { if (c.n > 0) for (const q of pieces) if (q.then && !c.e.dead) quietly(() => q.then(c)); };
  // a swing or a shot of p's with w, that has found e: the one rule for both players. null when it misses. o: { p, w, e, by, dir, x, y, rng, coda }
  // The dice are thrown in the order they always were: to hit, then for the harm (rng: the partner's own stream, js/partner19.js)
  function swing(o) {
    const { p, w, e, by, x, y } = o, d = e.def, rng = o.rng || (() => Math.random()), strong = Math.floor(p.attrs.Strength / 25);
    if (rng() > 0.55 + p.attrs.Agility / 250 + p.attrs.Luck / 600 + (w.ranged ? 0.15 : 0) && !open(e, by)) return null;   // (what stands open cannot be missed)
    let n = Math.floor(w.dmg[0] + rng() * (w.dmg[1] - w.dmg[0] + 1)) + strong; const dull = w.type === 'shot' && !!(d.quiet || d.hushkin);
    if (w.type === 'shot') { if (d.cacophony) n *= 2; if (dull) n = 0; }
    if (w.type === 'iron' && d.quiet) n = Math.floor(n * 1.5);
    if (w.type === 'glass' && d.cacophony) n = Math.floor(n * 1.6);
    if (w.type === 'iron' && d.cacophony && w !== WEAPONS.hands) n = Math.floor(n * 0.6);
    if (w.type === 'bronze') { if (d.cacophony) n = Math.floor(n * 1.35); if (d.quiet) n = Math.floor(n * 0.5); }
    if (w.type === 'bolt') { if (d.quiet) n = Math.floor(n * 1.4); if (d.cacophony) n = Math.floor(n * 0.5); }
    if (w.cleave && d.core) n = Math.floor(n * 1.2);
    if (d.armored && w.blunt) n = Math.floor(n * 1.5); else if (d.armored && w.type !== 'glass') n = Math.max(1, n - 3);
    const behind = behindMult(e, w, x, y, p); if (behind > 1) n *= behind;   // (Phase 200) unseen, from behind
    if (d.coda) n = o.coda ? o.coda(n) : codaShield(e, n);
    const id = p.weapons[p.weapon], c = { p, by, w, id, e, n, base: n / behind, behind, x, y };
    const how = { by, kind: w.ranged ? 'shot' : 'swing', w, id, dir: o.dir, x, y, behind, n0: n, best: w.dmg[1] > w.dmg[0] ? w.dmg[1] + strong : 0 };
    c.n = hurt(e, n + adds(c), how); e.flash = true; setTimeout(() => { e.flash = false; }, 90);
    if (d.machine && c.n > 0 && typeof MACHINES222 !== 'undefined' && MACHINES222 && MACHINES222.landed(e, w, x, y, by === 'guest') && e.hp > 0) hurt(e, e.hp, Object.assign({}, how, { kind: 'knee', n0: e.hp, best: 1 }));   // (Phase 222) at its knee
    return Object.assign(c, { dull });
  }

  // ---------------------------------------------------------------- what is said, and the proctor's knee
  const TX = {
    grille: 'It has stopped, and the blow goes in through the grille.',
    knee: 'You put it into the side of his knee, and it stops him.',
  };
  const tell = (by, t, k, ms) => { try { if (by === 'guest') SYNC19.tellGuest(t, k); else if (by === 'host') msg(t, k, ms || 2400); } catch (err) { /* nobody to hear it */ } };
  ears.push((b) => { if (b.how.open && b.n > 0 && bell(b.e) && !b.e.m230g && (b.how.by === 'host' || b.how.by === 'guest')) { b.e.m230g = true; tell(b.how.by, TX.grille, 'good'); } });
  // "She put it into the side of his knee" (Book One, l.4497): something blunt and light, from beside him or behind, stops a proctor for a
  // second; and not again until he has had time to set his feet [PROPOSED: the numbers]
  const KNEE = { side: Math.PI / 3, stop: 1, again: 5 };
  pieces.push({ then({ e, w, by, x, y }) {
    if (!pro(e) || !w.blunt || w.twoHanded || w.ranged || G.time < (e.m230k || 0) || Math.abs(normAng(Math.atan2(y - e.y, x - e.x) - lookOf(e))) < KNEE.side) return;
    e.m230k = G.time + KNEE.again; e.stun = Math.max(e.stun || 0, KNEE.stop); tell(by, TX.knee, 'good');
  } });
  return { HALF, TX, open, fightOf, swing, best, adds, then, piece(q) { pieces.push(q); }, hurt, mark, since, lost, foes, listen(fn) { ears.push(fn); } };
})();
function hurtEnemy(e, n, how) { return BLOW230.hurt(e, n, how); }
if (typeof window !== 'undefined') window.BLOW230 = BLOW230;
