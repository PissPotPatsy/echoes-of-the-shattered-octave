// The tables of tools/dev/bench230.js (its `table` mode calls this): from the lines of fights to words and numbers. No browser.
'use strict';
const fs = require('fs'), path = require('path');
const MARK = '<!-- bench230: everything below this line is written by tools/dev/bench230.js table -->';
const mean = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : null), r1 = (v) => (v == null ? null : Math.round(v * 10) / 10), r2 = (v) => (v == null ? null : Math.round(v * 100) / 100);
// fights -> cells: 'foe|calling|hand' -> { n, won, ok (won with a third of his health left), left, lost, s, landed, missed, hits, blocked, parried }
function cells(L) {
  const by = {}; const seen = new Set(); for (const r of L) { if (r.err || seen.has(r.k)) continue; seen.add(r.k); const q = r.k.split('|'), k = q.slice(0, 3).concat(q[4] || 'all').join('|'); (by[k] = by[k] || []).push(r); }
  const o = {}; for (const k in by) { const R = by[k], m = (f) => mean(R.map(f)); o[k] = { n: R.length, won: R.filter((r) => r.won).length, ok: R.filter((r) => r.won && r.left >= 1 / 3).length, left: r2(m((r) => r.left)), lost: r2(m((r) => r.lost)), s: r1(mean(R.filter((r) => r.down).map((r) => r.s))), landed: r1(m((r) => r.landed)), missed: r1(m((r) => r.missed)), hits: r1(m((r) => r.hits)), blocked: r1(m((r) => r.blocked)), parried: r1(m((r) => r.parried)) }; }
  return o;
}
const load = (f, lines) => { if (!f) return null; if (/\.jsonl$/.test(f)) return cells(lines(f)); return JSON.parse(fs.readFileSync(f, 'utf8')); };
// the four goals (heroes brief, section 6), from the cells
function goals(C, o, gear) {
  const { FOES, CALLINGS } = o, ids = Object.keys(CALLINGS).filter((c) => gear === 'all' || c !== 'archivist'), at = (f, c, h) => C[[f, c, h, gear].join('|')], G = { g1: [], g2: [], g3: {}, g4: {} };
  for (const [f] of FOES) { if (f.includes('.x')) continue; for (const c of ids) { const q = at(f, c, 'noparry'); if (q && q.ok < q.n) G.g1.push([f, c, q]); } }
  for (const [f] of FOES) for (const c of ids) { const a = at(f, c, 'careless'), b = at(f, c, 'careful'); if (a && b && a.lost >= 0.1 && b.lost >= a.lost * 0.5) G.g2.push([f, c, r2(b.lost / a.lost), a.lost, b.lost]); }
  const men = FOES.filter((f) => f[2] === 'man').map((f) => f[0]);
  for (const c of ids) { const T = men.map((f) => at(f, c, 'careful')).filter((q) => q && q.s != null).map((q) => q.s); G.g3[c] = { s: r1(mean(T)), men: T.length }; }
  const quick = Math.min(...ids.map((c) => G.g3[c].s).filter((v) => v != null)); for (const c of ids) G.g3[c].x = r2(G.g3[c].s / quick);
  // best at, and dreads: his harm against a family beside what the six lose to it on the average (careful)
  for (const c of ids) { const D = []; for (const [f] of FOES) { const L = ids.map((k) => at(f, k, 'careful')).filter(Boolean); const q = at(f, c, 'careful'); if (q && L.length === ids.length) D.push([f, r2(q.lost - mean(L.map((z) => z.lost))), q.lost]); } D.sort((a, b) => a[1] - b[1]); G.g4[c] = { best: D.slice(0, 2), worst: D.slice(-2).reverse() }; }
  return G;
}
function write(o) {
  const { A, FOES, CALLINGS, HANDS, lines } = o, B = load(A.before, lines), Z = load(A.after, lines), ids = Object.keys(CALLINGS), nameF = Object.fromEntries(FOES.map((f) => [f[0], f[1]]));
  if (A.sum) { fs.writeFileSync(A.sum, JSON.stringify(B, null, 0).replace(/\},"/g, '},\n"') + '\n'); }
  const GN = { all: 'with all he starts with', hand: 'with only what is in his hand' }, HN = { careless: 'careless', careful: 'careful', noparry: 'careful, never parries', guard: 'holds the guard', idle: 'stands still' }, pc = (v) => Math.round(v * 100) + '%';
  const cell = (q) => (q ? `${q.won}/${q.n}, ${pc(q.lost)}${q.s == null ? '' : ', ' + q.s + ' s'}` : ''), both = (k) => (Z ? `${cell(B[k])} → ${cell(Z[k])}` : cell(B[k]));
  const out = [MARK, '', '## How to read the tables', '', 'Each place holds eight fights: **won of eight, health lost, seconds until the foe was down.** Health lost is counted in hundredths of his whole health and goes on being counted after he has fallen, so it can pass 100%. A fight stops when the foe is down, when he has fallen three times, or after 75 seconds (30 for the one who stands still).' + (Z ? ' Before → after.' : ''), ''];
  const say = (C, when, gear) => {
    const G = goals(C, o, gear), ids = Object.keys(G.g3), n = FOES.filter((f) => !f[0].includes('.x')).length * ids.length, m = G.g1.length;
    out.push(`## The goals, ${when}: ${GN[gear]}`, '', `**1. Careful without a parry wins with a third of his health left, against any one foe, in every calling.** Held in all eight fights in ${n - m} of ${n} pairings of calling and foe. Not held:`, '', '| Foe | Callings (fights of eight that did hold) |', '|---|---|');
    for (const [f] of FOES) { const L = G.g1.filter((q) => q[0] === f); if (L.length) out.push(`| ${nameF[f]} | ${L.map((q) => CALLINGS[q[1]] + ' ' + q[2].ok).join(', ')} |`); }
    out.push('', '**2. Careful loses less than half of careless.** (Where careless loses a tenth of his health or more.) Not held:', '', '| Foe | Callings (careful, for each 100 that careless loses) |', '|---|---|');
    for (const [f] of FOES) { const L = G.g2.filter((q) => q[0] === f); if (L.length) out.push(`| ${nameF[f]} | ${L.map((q) => CALLINGS[q[1]] + ' ' + Math.round(q[2] * 100)).join(', ')} |`); }
    out.push('', '**3. No calling takes more than half as long again as the quickest against a man.** (Careful, the mean over the men.)', '', '| Calling | Seconds | Times the quickest |', '|---|---|---|');
    for (const c of ids) out.push(`| ${CALLINGS[c]} | ${G.g3[c].s} | ${G.g3[c].x}${G.g3[c].x > 1.5 ? ' **over**' : ''} |`);
    out.push('', '**4. Each calling has one family it is best at, and one it dreads.** (Careful: his health lost beside the mean of the six against the same foe.)', '', '| Calling | Best against | Dreads |', '|---|---|---|');
    const w = (L) => L.map((q) => `${nameF[q[0]]} (${q[1] > 0 ? '+' : ''}${Math.round(q[1] * 100)}%)`).join(', '); for (const c of ids) out.push(`| ${CALLINGS[c]} | ${w(G.g4[c].best)} | ${w(G.g4[c].worst)} |`);
    out.push('');
  };
  for (const g of ['all', 'hand']) { say(B, 'before', g); if (Z) say(Z, 'after', g); }
  const sum = (C, h, when, g) => { const Q = Object.keys(C).filter((k) => k.endsWith('|' + h + '|' + g)).map((k) => C[k]); if (!Q.length) return; const t = (f) => mean(Q.map(f)); out.push(`| ${HN[h]}${when}, ${g === 'all' ? 'all he has' : 'in his hand'} | ${pc(Q.reduce((a, q) => a + q.won, 0) / Q.reduce((a, q) => a + q.n, 0))} | ${pc(t((q) => q.lost))} | ${r1(mean(Q.filter((q) => q.s != null).map((q) => q.s)))} | ${r1(t((q) => q.landed))} | ${r1(t((q) => q.missed))} | ${r1(t((q) => q.hits))} | ${r1(t((q) => q.blocked))} | ${r1(t((q) => q.parried))} |`); };
  out.push('## The hands, over every calling and foe', '', '| Hand | Won | Health lost | Seconds | Blows landed | Missed | Blows taken | Blocked | Parried |', '|---|---|---|---|---|---|---|---|---|'); for (const g of ['all', 'hand']) for (const h of HANDS) { sum(B, h, Z ? ', before' : '', g); if (Z) sum(Z, h, ', after', g); } out.push('');
  out.push('## Every foe', ''); for (const [f, name] of FOES) { if (!Object.keys(B).some((k) => k.startsWith(f + '|'))) continue; out.push('### ' + name); for (const g of ['all', 'hand']) { const H = HANDS.filter((h) => g === 'all' || h !== 'idle'), I = ids.filter((c) => g === 'all' || c !== 'archivist'); out.push('', GN[g][0].toUpperCase() + GN[g].slice(1) + ':', '', '| Calling | ' + H.map((h) => HN[h]).join(' | ') + ' |', '|---|' + H.map(() => '---|').join('')); for (const c of I) out.push(`| ${CALLINGS[c]} | ${H.map((h) => both([f, c, h, g].join('|'))).join(' | ')} |`); } out.push(''); }
  let head = ''; try { head = fs.readFileSync(A.md, 'utf8').split(MARK)[0]; } catch (e) { /* a new page */ }
  fs.mkdirSync(path.dirname(A.md), { recursive: true }); fs.writeFileSync(A.md, head + out.join('\n')); console.log('wrote', A.md, Object.keys(B).length, 'cells;', Object.values(B).reduce((a, q) => a + q.n, 0), 'fights');
}
module.exports = write; module.exports.cells = cells; module.exports.goals = goals; module.exports.MARK = MARK;
