// What stands how high, and under which ceiling: the measuring half of tools/dev/ceilings.js and test/ceilings225.test.js, run in the
// page. measure(src) gives the top of the tallest PAINTED row of everything a foe or person can be shown as, in world units (its scale, its
// float and the rows of each picture that have paint in them), and walk(m) every cell of a map that somebody can stand in, and who.
'use strict';
/* eslint-disable no-undef */
function ceilingsInPage() {
  const inkTop = new WeakMap();   // a picture -> the share of its height that is above its first painted row
  const clear = (s) => { if (inkTop.has(s)) return inkTop.get(s); const d = s.data; let y = 0; scan: for (; y < s.h; y++) for (let x = 0; x < s.w; x++) if ((d[y * s.w + x] >>> 24) > 100) break scan; inkTop.set(s, y / s.h); return y / s.h; };
  const LIFT = 0.1, tops = new Map();   // LIFT: the little a drawn beast rises as it breathes, hops and strikes (js/anim.js, js/creature-life.js); the painted people and the figures have none
  const pic = (s, scale) => (s && s.data ? (scale * (s.hs || 1)) * (1 - clear(s)) + (s.dy || 0) * scale : 0);
  function topOf(e) {
    const scale = e.scale || 1, key = e.kind + '|' + e.sprite + '|' + scale + '|' + (e.yOff || 0); if (tops.has(key)) return tops.get(key);
    let best = 0, how = ''; const see = (v, n) => { if (v > best) { best = v; how = n; } };
    const F = e.kind === 'enemy' && MOVES203.engine.FIGS.find((f) => f.sprite === e.sprite && PAINTFOLK.riggable(f.id));
    if (F) { for (const m in F.MOVES) { const n = F.MOVES[m].n, by = Math.max(1, Math.floor(n / 6)); for (let i = 0; i < n; i += by) for (const o of [0, 2]) see(pic(MOVES203.engine.getFrame(F, m, Math.min(n - 1, i), o, true), scale), F.key + '.' + m); } }
    else if (e.kind !== 'enemy' && PAINTFOLK.has(e.sprite)) { for (const a of ['idle', 'walk', 'talk', 'attack', 'hurt']) if (PAINTFOLK.COUNT[a] && (a !== 'attack' || PAINTFOLK.canAttack(e.sprite))) for (let i = 0; i < PAINTFOLK.COUNT[a]; i += 2) for (const o of [0, 2]) see(pic(PAINTFOLK.frame(e.sprite, a, i, o), scale), a); }
    else for (const x of ['', '_w1', '_w2', '_a1', '_a2']) see(pic(Engine.sprites[e.sprite + x], scale) + (e.kind === 'enemy' ? LIFT : 0), 'picture' + x);
    const r = { top: +(best - (e.yOff || 0)).toFixed(3), how }; tops.set(key, r); return r;
  }
  const foe = (type, o) => hydrate(Object.assign({ kind: 'enemy', type, x: 0, y: 0 }, o || {}));
  // every cell it can walk to from where it stands; through doors too, unless it is one of the people (who keep to their room). A door's own
  // cell is a doorway, and may be low
  function reach(m, x, y, doors) {
    const W = m.w, seen = new Uint8Array(W * m.h), out = [], q = [[x | 0, y | 0]], ok = (a, b) => { if (a < 0 || b < 0 || a >= W || b >= m.h) return false; const c = m.get(a, b); return !c || (c.door && !c.portal && doors); };
    if (m.get(x | 0, y | 0)) { q.length = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (ok((x | 0) + a, (y | 0) + b)) { q.push([(x | 0) + a, (y | 0) + b]); break; } } if (!q.length) return out; seen[q[0][1] * W + q[0][0]] = 1;
    while (q.length) { const [a, b] = q.pop(); if (!m.get(a, b)) out.push([a, b]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = a + i, d = b + j; if (!ok(c, d) || seen[d * W + c]) continue; seen[d * W + c] = 1; q.push([c, d]); } }
    return out;
  }
  // the lowest room over its head in all of that: { room (ceiling above the ground there), x, y }
  function lowest(m, x, y, doors) { let r = null; for (const [a, b] of reach(m, x, y, doors)) { const z = m.ceilAt(a, b) - (m.groundAt ? m.groundAt(a + 0.5, b + 0.5) : 0); if (!r || z < r.room) r = { room: +z.toFixed(3), x: a, y: b, ceil: +m.ceilAt(a, b).toFixed(2) }; } return r; }
  function check(m, who, x, y, spare) { const t = topOf(who), l = lowest(m, x, y, who.kind === 'enemy'); return l ? { map: m.id, who: who.type || who.id || who.sprite, kind: who.kind, at: [+x.toFixed(1), +y.toFixed(1)], top: t.top, how: t.how, room: l.room, where: [l.x, l.y], over: +(t.top + (spare || 0) - l.room).toFixed(3) } : null; }
  // the generated places: the deep vaults at every depth's pool, and six days' daily floors, both looks of each
  function generated() {
    const out = [], keep = G.maps.procdungeon, lm = loadMap, now = Date.now, hub = G.flags;
    try { loadMap = () => {}; for (let d = 1; d <= 6; d++) for (let k = 0; k < 4; k++) { Date.now = () => 1700000000000 + k * 7777; G.procDepth = d; generateProceduralDungeon(d); const m = G.maps.procdungeon; m.id = 'procdungeon ' + d + '.' + k; out.push(m); } } finally { loadMap = lm; Date.now = now; G.flags = hub; if (keep) G.maps.procdungeon = keep; else delete G.maps.procdungeon; }
    for (const day of ['20261201', '20261202', '20261203', '20261204', '20261205', '20261206']) for (const f of [1, 2, 3]) { const m = DAILY18.genFloor(day, f); m.id += ' ' + day; out.push(m); } return out;
  }
  // everybody, everywhere with a roof: one row for each kind in each place, where it has least room
  function everything() {
    const rows = {}, put = (r) => { if (!r) return; const k = r.map + '|' + r.who, q = rows[k]; if (!q || r.over > q.over) rows[k] = Object.assign(r, { n: (q ? q.n : 0) + 1 }); else q.n++; }, maps = Object.values(G.maps).concat(generated());
    const add = (typeof CEIL225 !== 'undefined' && CEIL225.LATER) || {};
    for (const m of maps) { if (!m.ceil || m.outdoor || m.ceil === 'p178_open') continue; Engine.setMap(m);
      for (const e0 of m.entities) { if (!e0 || (e0.kind !== 'enemy' && e0.kind !== 'npc')) continue; const e = hydrate(Object.assign({}, e0)); if (e0._tall) e.scale = e0._tall; if (e.kind === 'enemy' ? !ENEMIES[e.type] : !Engine.sprites[e.sprite]) continue; put(check(m, e, e0.x, e0.y)); }
      for (const t of SCENES[m.id] || add[m.id] || []) { const sp = m.spawn || { x: 1.5, y: 1.5 }; put(check(m, foe(t), sp.x, sp.y)); }
      if (m.spawn) put(check(m, Object.assign(hydrate({ kind: 'npc', sprite: 'kaelen', x: 0, y: 0 }), { id: 'you, or Kaelen' }), m.spawn.x, m.spawn.y)); }
    return Object.values(rows).sort((a, b) => b.over - a.over);
  }
  const SCENES = { arena: ['golem', 'warden', 'hushwarden', 'wearer', 'legionnaire'], mausoleum: ['requiem', 'wearer_coda'], rootvault: ['golem'], p16h_vestry: ['legionnaire'], p16h_depot3: ['legionnaire'], p22_barrow: ['p22_woolwight'], quarry: ['legionnaire'] };
  return { topOf, foe, reach, lowest, check, clear, everything, generated };
}
async function open(p, url) {
  await p.goto(url.replace(/\/$/, '') + '/index.html?nosw=1', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof G !== 'undefined' && G.state === 'title' && Engine.sprites.proctor && Engine.sprites.dirge && Engine.sprites.warden_a1, null, { polling: 300 }); await p.waitForTimeout(2000);
  await p.evaluate('window.C225 = (' + ceilingsInPage.toString() + ')()'); await p.evaluate(() => { if (!G.maps || Object.keys(G.maps).length < 5) G.maps = buildAllMaps(); if (typeof buildArenaMap === 'function' && !G.maps.arena) G.maps.arena = buildArenaMap(); if (!G.flags) G.flags = {}; });
}
module.exports = { source: ceilingsInPage.toString(), open };
