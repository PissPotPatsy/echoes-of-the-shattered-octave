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
  function open(e, by) {
    if (!e || e.dead || e.hidden || e.state === 'passive') return 0;
    const f = typeof FIGHTS225 !== 'undefined' ? FIGHTS225.of(e) : null, o = f && f.open ? quietly(() => f.open(e, by), 0) : 0;
    return o === true ? HALF : Number(o) || 0;
  }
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
  const then = (c) => { for (const q of pieces) if (q.then && !c.e.dead) quietly(() => q.then(c)); };
  return { HALF, open, best, adds, then, piece(q) { pieces.push(q); }, hurt, mark, since, lost, foes, listen(fn) { ears.push(fn); } };
})();
function hurtEnemy(e, n, how) { return BLOW230.hurt(e, n, how); }
if (typeof window !== 'undefined') window.BLOW230 = BLOW230;
