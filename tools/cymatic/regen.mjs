// Makes the files the game takes from the Cymatic City Engine, from tools/cymatic/places.json.
//   CYMATIC=/path/to/cymatic-city-engine node tools/cymatic/regen.mjs [--check] [realm ...]
// Writes mods/cymatic/<mod>.json (the catacombs and deeps under each great city that has a `mod`, data only, imported
// from Options → Mod dungeons) and checks each validates with js/mods.js. The two cut places (the Umbral Tiers and
// Null-Watch) are frozen: their grids are compared, never rewritten. --check writes nothing and fails on any change.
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
const MODS = require(join(ROOT, 'js', 'mods.js'));
const table = JSON.parse(readFileSync(join(ROOT, 'tools', 'cymatic', 'places.json'), 'utf8'));
const args = process.argv.slice(2), check = args.includes('--check'), only = args.filter((a) => !a.startsWith('--'));
if (ENGINE_VERSION !== table.engine) console.warn(`places.json was made with engine ${table.engine}; this engine is ${ENGINE_VERSION}`);
let bad = 0;
for (const p of table.places) {
  if (only.length && !only.includes(p.realm)) continue;
  const profile = { frequency: p.frequency, fundamentalHz: 48, seed: 1, preset: 'city', plate: p.plate ?? 'circle' };
  const t0 = Date.now();
  if (p.mod) {
    const city = cityOf({ ...profile, magic: table.underworld });
    const { mod, stats } = toOctaveMod(city, { id: p.mod, cityName: p.city });
    const text = JSON.stringify(mod, null, 2) + '\n', file = join(ROOT, 'mods', 'cymatic', `${p.mod}.json`);
    const v = MODS.validate(text);
    if (!v.ok || v.warnings.length) { bad++; console.log(`FAIL ${p.city}: the game refuses the mod: ${[...v.errors, ...v.warnings].join('; ')}`); }
    const same = existsSync(file) && readFileSync(file, 'utf8') === text;
    if (check) { if (!same) { bad++; console.log(`FAIL ${p.city}: mods/cymatic/${p.mod}.json differs from what its profile makes`); } }
    else { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); }
    console.log(`${p.city} (${p.frequency} Hz): ${mod.maps.map((m, k) => `${m.id} ${stats[k].open} cells`).join(', ')}${same ? ', unchanged' : check ? '' : ', written'} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } else console.log(`${p.city} (${p.frequency} Hz): no dungeons, ${p.noDungeons}`);
  if (p.grid) {
    const g = toOctaveGrid(generateCity(profile), { preset: p.grid.preset });
    const shipped = require(join(ROOT, p.grid.file)), rows = shipped.rows.map(unrle);
    let d = 0; g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== rows[j][i]) d++; });
    console.log(`  ${p.grid.file} (frozen): ${d} of ${g.w * g.h} cells differ from today's plan`);
  }
}
if (bad) { console.log(`${bad} problem(s)`); process.exit(1); }
