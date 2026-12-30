// Furnishes the dungeons under the cities: the engine's plan (tools/cymatic/plans/) and a dungeon file
// (tools/cymatic/under/<dungeon>.mjs) together, through js/mods.js, into mods/cymatic/<pack>.json.
//   node tools/cymatic/furnish.mjs [--check] [--draft] [--plan] [pack ...]
// --check writes nothing and fails if one letter of a pack would change. --draft writes nothing and says all that is wrong.
// --plan draws each dungeon: "," a cell cut out of the plan's rock, "%" one filled in, letters for what stands there.
// Same input, same letters: no clock and no chance in here.
//
// A DUNGEON FILE says, by `export default { ... }`:
//   plan:   [city, id]              the plan it is cut from
//   key:    { '#': 't_cobble', ... }  what each wall letter of `rows` is made of ('.', 'D', 'S' and 'X' are as in a pack)
//   rows:   the plan after cutting, drawn: one text, a line to a row
//   map:    every other field of the map, as docs/mods.md has it (id, name, floor, ceil, ambient, ..., entities)
//   npcs, items, enemies, quests:   as in a pack; ids must not clash with those of the pack's other dungeon
//   shown:  (optional) lines the player meets that are not said by a rule, for the suite
// It is looked at here, in Node, before the game sees it: the grid against the plan, every open cell and every thing,
// person and foe walked to with the solid things in place (the game's own solidAt() has the last word, test/cymatic.test.js),
// every flag both set and asked for, no word that has no place under a city.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..');
const AUTHOR = 'The Shattered Octave';
export const PACKS = [
  { id: 'under_oakhaven', version: '2.0.0', name: 'Under Oakhaven', dungeons: ['unbound', 'drains'],
    description: 'Two places under the town: the vault nobody talks about, and the drains, where a dead man hid something that must not ring.' },
  { id: 'under_cinderhold', version: '2.1.0', name: 'Under Cinderhold', dungeons: ['wall', 'warm'],
    description: 'Two places in the Tiers: the wall that was cut for nine hundred, and the rock behind Number Two furnace, where people bring their ember-blind to sit.' },
  { id: 'under_sandglass_bazaar', version: '2.0.0', name: 'Under Sandglass Bazaar', dungeons: ['sandway'],
    description: 'The old caravan road out from under the dome. The sand can be read: walk, hurry or hide.' },
];

export function planOf([city, id]) {
  const j = JSON.parse(readFileSync(join(HERE, 'plans', `${city}.json`), 'utf8')), m = j.maps.find((x) => x.id === id);
  if (!m) throw new Error(`no plan ${id} in plans/${city}.json`);
  return m;
}
const open = (ch) => ch === '.' || ch === 'S' || ch === 'X' || ch === 'D';

// the drawn rows, with digits for the letters
export function gridOf(d) {
  const rows = (Array.isArray(d.rows) ? d.rows : d.rows.split('\n')).map((r) => r.trim()).filter(Boolean);
  const letters = Object.keys(d.key), used = letters.filter((l) => rows.some((r) => r.includes(l)));
  return { rows, walls: used.map((l) => d.key[l]), coded: rows.map((r) => r.replace(/[^.SXD]/g, (ch) => { const i = used.indexOf(ch); if (i < 0) throw new Error(`${d.map.id}: "${ch}" is not in the key`); return String(i + 1); })) };
}
// one dungeon as a map of the pack
export function mapOf(d) { const g = gridOf(d); return { ...d.map, w: g.rows[0].length, h: g.rows.length, walls: g.walls, rows: g.coded }; }

export async function dungeon(id) { return (await import(pathToFileURL(join(HERE, 'under', `${id}.mjs`)))).default; }
export async function packOf(p) {
  const ds = []; for (const id of p.dungeons) ds.push(await dungeon(id));
  const mod = { schemaVersion: 2, id: p.id, version: p.version, name: p.name, author: AUTHOR, description: p.description, maps: ds.map(mapOf) };
  for (const k of ['enemies', 'items', 'npcs', 'quests']) { const all = ds.flatMap((d) => d[k] || []); if (all.length) mod[k] = all; }
  return { mod, ds };
}

// ---- what is looked at
const WORDS = [/catacomb/i, /\bcrypt/i, /\bgods?\b/i, /frostmonth/i, /longest night/i, /\bdial\b/i, /sealed[^.]*stair|stair[^.]*sealed/i, /\blilac\b/i, /\b(mais|oui|non|merci|monsieur|madame)\b/i];
export function textsOf(v, out = [], path = '') {
  if (typeof v === 'string') { if (/(^|\.)(text|say|look|label|name|desc|description|greet|title|broken|says|lines\.\d+)$/.test(path)) out.push([path, v]); }
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) textsOf(v[k], out, path ? `${path}.${k}` : k);
  return out;
}
export function flagsOf(mod) {
  const set = new Set(), asked = new Set();
  const ask = (c) => { if (!c || typeof c !== 'object') return; if (c.flag) asked.add(c.flag); for (const x of c.all || []) ask(x); if (c.atLeast) for (const f of c.atLeast.of) asked.add(f); };
  (function walk(v, k) {
    if (!v || typeof v !== 'object') return;
    if (k === 'if') { ask(v); return; }
    if (typeof v.flag === 'string') set.add(v.flag);
    for (const q of Object.keys(v)) walk(v[q], q);
  })(mod, '');
  return { set, asked };
}
// The game's own body: four corners 0.24 out, 0.22 round each solid thing of radius 0.35 (js/game.js, solidAt).
export function walk(m, N = 10) {
  const { w, h, rows } = m, W = w * N, solids = (m.entities || []).filter((e) => (e.kind === 'prop' && e.solid !== false) || e.kind === 'npc');
  const cell = (x, y) => open((rows[Math.floor(y)] || '')[Math.floor(x)] || '#') && rows[Math.floor(y)][Math.floor(x)] !== 'X';
  const free = (x, y) => cell(x - 0.24, y - 0.24) && cell(x + 0.24, y - 0.24) && cell(x - 0.24, y + 0.24) && cell(x + 0.24, y + 0.24) && !solids.some((e) => (x - e.x) ** 2 + (y - e.y) ** 2 < 0.57 ** 2);
  const sy = rows.findIndex((r) => r.includes('S')), sx = rows[sy].indexOf('S'), seen = new Uint8Array(W * h * N), q = [Math.round((sy + 0.5) * N) * W + Math.round((sx + 0.5) * N)]; seen[q[0]] = 1;
  let far = 0; const dist = new Map([[q[0], 0]]);
  for (let k = 0; k < q.length; k++) {
    const c = q[k], i = c % W, j = (c - i) / W, dd = dist.get(c); far = Math.max(far, dd);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (j + b) * W + i + a; if (!seen[n] && free((i + a) / N, (j + b) / N)) { seen[n] = 1; dist.set(n, dd + 1 / N); q.push(n); } }
  }
  const at = (x, y, r) => { let best = Infinity; for (let j = Math.floor((y - r) * N); j <= (y + r) * N; j++) for (let i = Math.floor((x - r) * N); i <= (x + r) * N; i++) if (j >= 0 && i >= 0 && seen[j * W + i] && (i / N - x) ** 2 + (j / N - y) ** 2 <= r * r) best = Math.min(best, dist.get(j * W + i)); return best; };
  const shut = [];
  rows.forEach((r, y) => { for (let x = 0; x < w; x++) if (r[x] === '.' && at(x + 0.5, y + 0.5, 0.7) === Infinity) shut.push([x, y]); });
  const ey = rows.findIndex((r) => r.includes('X')), ex = rows[ey].indexOf('X');
  return { far, at, shut, out: at(ex + 0.5, ey + 0.5, 1.0) };
}
export function lookOver(mod, ds) {
  const bad = [], note = [];
  mod.maps.forEach((m, i) => {
    const d = ds[i], plan = planOf(d.plan); let cut = 0, fill = 0, kept = 0;
    if (plan.w !== m.w || plan.h !== m.h) bad.push(`${m.id}: is ${m.w} by ${m.h}, its plan ${plan.w} by ${plan.h}`);
    m.rows.forEach((r, y) => { for (let x = 0; x < m.w; x++) { const a = open(plan.rows[y][x]), b = open(r[x]); if (a && b) kept++; else if (b) cut++; else if (a) fill++; } });
    const W = walk(m);
    if (W.out === Infinity) bad.push(`${m.id}: the way out cannot be walked to`);
    for (const [x, y] of W.shut) bad.push(`${m.id}: the open cell (${x}, ${y}) cannot be stood in`);
    let last = 0;
    for (const e of m.entities || []) { const n = e.id || e.npc || e.sprite || e.type || e.modItem || e.item, r = W.at(e.x, e.y, 1.0); if (r === Infinity) bad.push(`${m.id}: ${e.kind} ${n} at (${e.x}, ${e.y}) cannot be walked to`); else last = Math.max(last, r); if (e.rest && W.at(e.rest.at[0], e.rest.at[1], 1.0) === Infinity) bad.push(`${m.id}: where ${n} rests cannot be walked to`); for (const q of e.kind === 'enemy' ? e.round || [] : []) if (W.at(q[0], q[1], 0.4) === Infinity) bad.push(`${m.id}: the round of ${n} goes where nobody can stand, (${q[0]}, ${q[1]})`); }
    const spots = (m.entities || []).filter((e) => e.kind !== 'enemy');
    for (let a = 0; a < spots.length; a++) for (let b = a + 1; b < spots.length; b++) if (Math.hypot(spots[a].x - spots[b].x, spots[a].y - spots[b].y) < 0.3 && !spots[a].if && !spots[b].if) bad.push(`${m.id}: two things in one place at (${spots[a].x}, ${spots[a].y})`);
    note.push(`${m.id}: ${kept} cells of the plan kept, ${cut} cut, ${fill} filled; ${(m.entities || []).length} things, people and foes; the farthest ${last.toFixed(0)} steps of a cell from the stair`);
  });
  const { set, asked } = flagsOf(mod);
  for (const f of asked) if (!set.has(f)) bad.push(`the flag ${f} is asked for and never set`);
  for (const f of set) if (!asked.has(f)) note.push(`the flag ${f} is set and never asked for`);
  const texts = textsOf(mod);
  for (const [p, t] of texts) for (const w of WORDS) if (w.test(t)) bad.push(`${p}: "${t.slice(0, 60)}" has a word that does not belong (${w})`);
  note.push(`${texts.length} texts, ${texts.reduce((n, t) => n + t[1].length, 0)} letters; ${set.size} flags`);
  return { bad, note };
}
export function draw(m, d) {
  const plan = planOf(d.plan), g = m.rows.map((r, y) => [...r].map((ch, x) => { const a = open(plan.rows[y][x]), b = open(ch); return ch === 'S' || ch === 'X' ? ch : b ? (a ? '.' : ',') : a ? '%' : ch === '1' ? '#' : ch; }));
  const L = { enemy: 'f', item: 'i', npc: 'P' };
  for (const e of m.entities || []) g[Math.floor(e.y)][Math.floor(e.x)] = e.kind === 'prop' ? (e.sprite === 'lamp' ? '*' : e.look || e.id ? 'O' : 'o') : L[e.kind];
  return '    ' + [...Array(m.w).keys()].map((i) => (i / 10) | 0).join('') + '\n    ' + [...Array(m.w).keys()].map((i) => i % 10).join('') + '\n' + g.map((r, y) => String(y).padStart(2) + '  ' + r.join('')).join('\n');
}

async function main() {
  const MODS = createRequire(import.meta.url)(join(ROOT, 'js', 'mods.js'));
  const args = process.argv.slice(2), check = args.includes('--check'), draft = args.includes('--draft'), only = args.filter((a) => !a.startsWith('--'));
  let bad = 0;
  for (const p of PACKS) {
    if (only.length && !only.includes(p.id)) continue;
    const missing = p.dungeons.filter((d) => !existsSync(join(HERE, 'under', `${d}.mjs`)));
    if (missing.length) { console.log(`${p.id}: not written yet (${missing.map((x) => `under/${x}.mjs`).join(', ')})`); if (check) bad++; continue; }
    const { mod, ds } = await packOf(p), seen = lookOver(mod, ds), v = MODS.validate(JSON.stringify(mod));
    if (args.includes('--plan')) mod.maps.forEach((m, i) => console.log(`\n${m.name}\n${draw(m, ds[i])}`));
    for (const n of seen.note) console.log(`  ${p.id} ${n}`);
    const wrong = [...seen.bad, ...v.errors, ...v.warnings]; for (const w of wrong) console.log(`FAIL ${p.id} ${w}`);
    if (wrong.length) { bad += wrong.length; continue; }
    const text = JSON.stringify(v.mod, null, 2) + '\n', file = join(ROOT, 'mods', 'cymatic', `${p.id}.json`), same = existsSync(file) && readFileSync(file, 'utf8') === text;
    if (check && !same) { bad++; console.log(`FAIL ${p.id}: mods/cymatic/${p.id}.json differs from what its files make`); }
    if (!check && !draft && !same) writeFileSync(file, text);
    console.log(`${p.id}: ${text.length} letters${same ? ', unchanged' : check || draft ? '' : ', written'}`);
  }
  if (bad) { console.log(`${bad} problem(s)`); process.exit(1); }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
