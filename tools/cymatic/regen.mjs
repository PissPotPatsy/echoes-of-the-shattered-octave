// Makes what the game takes from the Cymatic City Engine, from tools/cymatic/places.json.
//   CYMATIC=/path/to/cymatic-city-engine node tools/cymatic/regen.mjs [--check] [realm ...]
// Writes tools/cymatic/plans/<city>.json: the engine's own plan of each dungeon we keep (`keep`), untouched. The packs in
// mods/cymatic/ are furnished from those plans by hand (tools/cymatic/under/, tools/cymatic/furnish.mjs; Phase 227): this
// tool no longer writes them. The two cut places (the Umbral Tiers and Null-Watch) are frozen: their grids are compared,
// never rewritten. --check writes nothing and fails on any change.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CY = resolve(process.env.CYMATIC ?? join(ROOT, '..', 'cymatic-city-engine'));
if (!existsSync(join(CY, 'src', 'adapters', 'octave.js'))) { console.error(`No Cymatic City Engine with the Octave adapter at ${CY} (set CYMATIC)`); process.exit(1); }
const { cityOf } = await import(pathToFileURL(join(CY, 'src', 'query.js')));
const { generateCity, ENGINE_VERSION } = await import(pathToFileURL(join(CY, 'src', 'cymatic-engine.js')));
const { toOctaveMod, toOctaveGrid, unrle } = await import(pathToFileURL(join(CY, 'src', 'adapters', 'octave.js')));
const require = createRequire(import.meta.url);
const table = JSON.parse(readFileSync(join(ROOT, 'tools', 'cymatic', 'places.json'), 'utf8'));
const args = process.argv.slice(2), check = args.includes('--check'), only = args.filter((a) => !a.startsWith('--'));
if (ENGINE_VERSION !== table.engine) console.warn(`places.json was made with engine ${table.engine}; this engine is ${ENGINE_VERSION}`);
let bad = 0;
for (const p of table.places) {
  if (only.length && !only.includes(p.realm)) continue;
  const profile = { frequency: p.frequency, fundamentalHz: 48, seed: 1, preset: 'city', plate: p.plate ?? 'circle' };
  const t0 = Date.now();
  if (p.keep) {
    const city = cityOf({ ...profile, magic: table.underworld });
    const { mod, stats } = toOctaveMod(city, { id: p.mod, cityName: p.city }), name = p.city.toLowerCase().replace(/ /g, '_');
    const maps = p.keep.map((id) => mod.maps.find((m) => m.id === id)), gone = p.keep.filter((id, i) => !maps[i]);
    if (gone.length) { bad++; console.log(`FAIL ${p.city}: today's engine has no ${gone.join(', ')} under it`); continue; }
    const text = JSON.stringify({ about: `The engine's own plan of each dungeon we keep under ${p.city}, untouched (written and checked by tools/cymatic/regen.mjs). What is cut, filled and furnished is in tools/cymatic/under/.`, city: p.city, frequency: p.frequency, engine: table.engine, maps }, null, 1) + '\n';
    const file = join(ROOT, 'tools', 'cymatic', 'plans', `${name}.json`), same = existsSync(file) && readFileSync(file, 'utf8') === text;
    if (check) { if (!same) { bad++; console.log(`FAIL ${p.city}: tools/cymatic/plans/${name}.json differs from what its profile makes`); } }
    else { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); }
    console.log(`${p.city} (${p.frequency} Hz): ${maps.map((m) => `${m.id} ${stats[mod.maps.indexOf(m)].open} cells`).join(', ')}${same ? ', unchanged' : check ? '' : ', written'} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } else console.log(`${p.city} (${p.frequency} Hz): no dungeons, ${p.noDungeons}`);
  if (p.grid) {
    const g = toOctaveGrid(generateCity(profile), { preset: p.grid.preset });
    const shipped = require(join(ROOT, p.grid.file)), rows = shipped.rows.map(unrle);
    let d = 0; g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== rows[j][i]) d++; });
    console.log(`  ${p.grid.file} (frozen): ${d} of ${g.w * g.h} cells differ from today's plan`);
  }
}
if (bad) { console.log(`${bad} problem(s)`); process.exit(1); }
