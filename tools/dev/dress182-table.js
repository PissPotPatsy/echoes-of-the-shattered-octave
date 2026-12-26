// Phase 182 (dress by region): turn the raw audit (tools/dev/dress182-audit.js) into the tables of
// army/P182-DRESS/AUDIT.md: every place's people grouped by region, which crowd looks are worn in which regions, and
// which of those are shared between regions that should look different. No browser.
//   node tools/dev/dress182-table.js [audit.json] > army/P182-DRESS/AUDIT-tables.md
'use strict';
const fs = require('fs'), path = require('path');
const IN = process.argv[2] || path.join(__dirname, '..', '..', 'army', 'P182-DRESS', 'audit.json');
const d = JSON.parse(fs.readFileSync(IN, 'utf8'));

// the game's places, by region (from the map list and its doors; interiors go with the place their door opens on)
const REGIONS = [
  ['OAK', 'Oakhaven (inside the Hedge)', /^(tavern|lyra_house|greenhall|surgery|mill|chapel|tannery|orla_house|underhedge|oakhaven|quarry|rootvault|watchhouse|cooper_house|arena|p13h_tarrow|p29_bakery|p29_chandler|p30_.*|p46_.*|lib_conservatory|lib_bonded|ln17_.*|p59_.*|p16h_depot3|p16h_vestry|p49_meadow)$/],
  ['REACH', 'The Reach outside the Hedge (Wethercombe, the Bellwether, the Downs, Greenroot, the drove roads)', /^(clearing|greenroot.*|p79_.*|p20_downs|p22_.*|p47_stones|p83_wethers|p83_hollows|p150_farmcellar|p151_cot_.*|p151_bellrooms|p29_farmhouse|p29_barn|p29_cottage)$/],
  ['STILL', 'Stillwater and the Flume (the Landing, the Low Rings, the Stride, the Pound Stair)', /^(flume_.*|p16d_lower|p83_stride|p83_poundstair|p85_.*|p178_tobit)$/],
  ['WG', 'Whisper-Grove (Part Three: the Sunken Court, the Malting, Bell Yard, the Willows, the Cordon)', /^(whispergrove|cloister|malting|p61_yard|catacombs|wickhouse|lib_moot|p31_.*|p146_.*|p16k_.*|p50_.*)$/],
  ['DW', 'The Deep Woods and the Mausoleum (Part Four)', /^(deepwoods|mausoleum|belfry|lib_scriptorium)$/],
  ['CANT', 'Port Cantabile and Driftwood Cay (the coast)', /^(cantabile_.*|p150_orph.*)$/],
  ['TIERS', 'Sol-Luminary below the line (the Umbral Tiers, the Anchorage, the crews\' berth)', /^(p92_.*|p94_.*|p149_.*|p151_berth|p95_chain)$/],
  ['BLEACH', 'Sol-Luminary above the line (the Vigil, the Basilica school, the White Mile, the anchor-houses)', /^(p95_house|p96_.*|p97_.*)$/],
  ['NW', 'The Rift: Null-Watch (the Wall, the Halls, Battery Six, the bunk-halls)', /^(p100_.*|p113_.*|p147_.*|p151_halls)$/],
  ['RZ', 'The Rift: Redoubt Zero (the Redoubt, the taverns, the guard-room, the barracks, the Edge)', /^(p114_.*|p151_rzb_.*)$/],
];
const regionOf = (id) => { for (const [k, , rx] of REGIONS) if (rx.test(id)) return k; return '??'; };
const NAME = Object.fromEntries(REGIONS.map(([k, n]) => [k, n]));

// a crowd look (worn by anonymous people) or a named person's own picture
const CROWD = /^(d182_.*|townsman|townswoman|hollow|p60_.*|p62_hollow_.*|p150_.*|p148_.*|p100_tr_.*|p100_watcher|p149_.*|p92_folk_.*|p16f_(dockman|dockwoman)|p17c_child|p17c_hand|p61_clerk|p146c_tr_.*|p96v_cleric_.*|mourner)$/;
const base = (s) => s.replace(/_l160s\d+$/, '');

const R = {}; // region -> look -> { n, maps:Set, ids:Set, src:Set }
const named = {}; // region -> Set
const mapsOf = {};
for (const [id, m] of Object.entries(d.maps)) {
  const r = regionOf(id); (mapsOf[r] = mapsOf[r] || []).push(id);
  for (const [sp0, s] of Object.entries(m.seen)) {
    const sp = base(sp0);
    if (!CROWD.test(sp)) { (named[r] = named[r] || new Set()).add(sp); continue; }
    const x = ((R[r] = R[r] || {})[sp] = R[r][sp] || { n: 0, maps: new Set(), ids: new Set(), src: new Set() });
    x.n += s.n; x.maps.add(id); s.ids.forEach((i) => x.ids.add(i)); s.src.forEach((i) => x.src.add(i));
  }
}
const order = REGIONS.map(([k]) => k);
const out = [];
const P = (s) => out.push(s);

P('## Table 1. Every place, by region: the crowd looks worn there');
P('');
P('Counts are sightings: each map was loaded at 11:00, 19:30 and 23:00 at each of the three story stages that reach it (the Reach before the Rite; Part Three; Part Four), and every visible person counted once per load. Seated people (`_l160sN`) are counted under the look they stand in. Named people (their own pictures) are listed apart and are not to be changed.');
P('');
for (const k of order) {
  const L = R[k] || {};
  P('### ' + NAME[k]);
  P('');
  P('Maps: ' + (mapsOf[k] || []).map((m) => '`' + m + '`').join(', ') + '.');
  P('');
  P('| Look | Sightings | Maps | Worn by (ids) | Placed by |');
  P('|---|---:|---:|---|---|');
  for (const [sp, x] of Object.entries(L).sort((a, b) => b[1].n - a[1].n)) {
    const ids = [...x.ids].sort(); const idsT = ids.slice(0, 8).join(', ') + (ids.length > 8 ? ', +' + (ids.length - 8) : '');
    P('| `' + sp + '` | ' + x.n + ' | ' + x.maps.size + ' | ' + idsT + ' | ' + [...x.src].sort().join(', ') + ' |');
  }
  P('');
  P('Named people here (their own pictures, kept): ' + ([...(named[k] || [])].sort().map((s) => '`' + s + '`').join(', ') || 'none') + '.');
  P('');
}

P('## Table 2. Crowd looks worn in more than one region');
P('');
P('Sightings per region. A blank is none.');
P('');
P('| Look | ' + order.join(' | ') + ' | Regions |');
P('|---|' + order.map(() => '---:').join('|') + '|---:|');
const looks = new Set(); for (const k of order) for (const sp of Object.keys(R[k] || {})) looks.add(sp);
const multi = [];
for (const sp of [...looks].sort()) {
  const row = order.map((k) => (R[k] && R[k][sp] ? R[k][sp].n : 0));
  const nreg = row.filter((v) => v).length; if (nreg < 2) continue;
  multi.push([sp, row, nreg]);
}
multi.sort((a, b) => b[2] - a[2] || b[1].reduce((s, v) => s + v, 0) - a[1].reduce((s, v) => s + v, 0));
for (const [sp, row, nreg] of multi) P('| `' + sp + '` | ' + row.map((v) => (v ? String(v) : '')).join(' | ') + ' | ' + nreg + ' |');
P('');
P('Region keys: ' + REGIONS.map(([k, n]) => '**' + k + '** ' + n.replace(/ \(.*$/, '')).join('; ') + '.');
P('');

P('## Table 3. The look pools written in the code (not only what was seen)');
P('');
P('| Pool | Where it is used | Looks |');
P('|---|---|---|');
for (const [room, r] of Object.entries(d.roles)) P('| LIVED160.ROLES.`' + room + '` (' + (r.id || 'same id') + ') | ' + (NAME[regionOf(room.split('.')[0])] || 'The households (the Wethercombe cottages)').replace(/ \(.*$/, '') + ' | ' + r.looks.map((l) => '`' + l + '`' + (d.sprites[l] === null || (d.sprites[l] === undefined && !looks.has(l)) ? ' (no such sprite)' : '')).join(', ') + ' |');
for (const j of d.journeys) P('| LIFE155.J `' + j.key + '` (' + j.id + ') | ' + j.home + ' to ' + j.dest + ' | ' + j.who.map((l) => '`' + l + '`').join(', ') + ' |');
P('');
process.stdout.write(out.join('\n'));
