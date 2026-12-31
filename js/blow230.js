// ============================================================
//  blow230 — Phase 230 (30 Dec 2026): the one place where a blow is dealt.
//
//  Until now fifteen lines in twelve files took health from a foe, each in its own way, and fifteen modules found out that a blow
//  had landed by comparing health before and after. So the number over a foe's head could be less than what it lost, and what a foe
//  with a fight of its own takes of a blow was asked for some blows and not for others.
//
//    hurtEnemy(e, n, how)   takes the health, writes the blow down, tells who listens, and returns what it took.
//                           how: { by: 'host' | 'guest' | 'mate' | 'world', kind: 'swing' | 'shot' | 'bash' | 'song' | 'gear' | 'fire' | 'fall',
//                                  w, id, dir, x, y, behind }
//    BLOW230.mark()         where we are in the list; BLOW230.since(mark): the blows after it, { e, n, how, hp0, state0 }, oldest first
//    BLOW230.lost(mark, e)  what one foe has lost since; BLOW230.foes(mark): every foe struck since, with that, as a Map
//    BLOW230.listen(fn)     told of each blow as it lands (presentation only)
//
//  It does not kill, wake, flash, sound or speak: whoever deals the blow does those, in its own order (killEnemy throws the dice for what
//  falls, so when it is called matters). It never calls Math.random. Nothing here is saved.
//  On a co-op guest's page a foe's health comes from the host (js/sync19.js) and nothing passes here: what draws a flinch there compares.
// ============================================================
'use strict';
const BLOW230 = (() => {
  const KEEP = 256, list = [], ears = [];
  let seq = 0;
  function hurt(e, n, how) {
    const b = { i: ++seq, e, n, how: how || {}, hp0: e.hp, state0: e.state };
    e.hp -= n;
    list.push(b); if (list.length > KEEP) list.splice(0, list.length - KEEP);
    for (const fn of ears) { try { fn(b); } catch (err) { try { console.warn('blow230', err); } catch (_) { /* no console */ } } }
    return n;
  }
  const mark = () => seq;
  const since = (m) => list.filter((b) => b.i > m);
  const lost = (m, e) => { let n = 0; for (const b of list) if (b.i > m && b.e === e) n += b.n; return n; };
  const foes = (m) => { const M = new Map(); for (const b of list) if (b.i > m) M.set(b.e, (M.get(b.e) || 0) + b.n); return M; };
  return { hurt, mark, since, lost, foes, listen(fn) { ears.push(fn); } };
})();
function hurtEnemy(e, n, how) { return BLOW230.hurt(e, n, how); }
if (typeof window !== 'undefined') window.BLOW230 = BLOW230;
