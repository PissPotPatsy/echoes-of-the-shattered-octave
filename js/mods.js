// ============================================================
//  mods — Phase 7: versioned, data-only mod schemas, a hand-written validator,
//  a local mod library (localStorage), a "Mod dungeons" panel and a grid dungeon editor.
//
//  Safety model (see docs/mods.md):
//   * A mod is JSON. Nothing in it is ever executed: no eval, no Function, no dynamic import,
//     no script or markup. Every key is on an allow-list (unknown keys are rejected), every string
//     is length-limited and may not contain markup characters, every number is range-checked or
//     clamped, every sprite / texture / enemy / item reference must be a name from the game's own
//     catalogs, and the validator REBUILDS a clean copy of the mod from scratch (the "normalized"
//     mod); only that copy is ever stored or used.
//   * Mod ids are namespaced "mod:<modid>:<local>" (maps, enemies, items, NPCs) and quest flags
//     live under "mod:<modid>:" in G.flags, so a mod can never touch a base flag or catalog entry.
//   * Nothing is added to the save format: mod map states ride in the existing per-map section, mod
//     flags in G.flags. A save made inside a mod map relocates to the dungeon's entrance when the mod is
//     missing or changed (restoreGame wrapper); a base save never needs a mod.
//   * Switch: GFX-free; "off" = no enabled mods. The Options menu gets one row, "Mod dungeons".
//  Art: the editor draws its grid from the game's own textures (procedural stand-in UI).
// ============================================================
'use strict';

const MODS = (() => {
  // ------------------------------------------------------------------ limits & catalogs
  const LIM = {
    fileChars: 131072, storeChars: 786432, mods: 12, maps: 3, enemies: 8, items: 16, npcs: 8, quests: 8,
    entities: 80, enemiesPerMap: 40, rules: 16, effects: 6, flags: 32, walls: 8,
    mapMin: 8, mapMax: 40, name: 40, author: 40, desc: 200, text: 300, nodes: 20000, depth: 10, str: 2000, errors: 40,
  };
  // Wall textures a mod may use, in canonical order (the order normalization sorts them into).
  const WALL_TEX = ['t_stone', 't_wood', 't_house', 't_roof', 't_hedge', 't_cobble', 't_glassrock', 't_marble', 't_brass', 't_greymarble', 't_catacomb', 't_mausoleum', 't_deepwood', 't_moss'];
  const FLOOR_TEX = ['t_flag', 't_cobble', 't_grass', 't_wood', 't_moss', 't_stone', 't_marble', 't_greymarble'];
  const CEIL_TEX = ['t_stone', 't_wood', 'c_beams', 'c_vault', 'c_rock'];
  const MUSIC = ['dungeon', 'inside', 'cloister', 'mausoleum', 'root'];
  // Enemy behaviour types a mod may vary. Bosses and the ones game.js special-cases by id are excluded.
  const ENEMY_BASES = ['hound', 'legionnaire', 'golem', 'proctor', 'mites', 'quiet', 'weaverling', 'drowned', 'marine', 'dirge', 'warden', 'tongueless', 'outrider', 'hushwarden', 'hushmoth', 'deacon', 'captain', 'slagghast'];
  const PROPS = ['lamp', 'crates', 'bones', 'chair', 'table', 'bed', 'shelf', 'hearth', 'pump', 'sign', 'chest', 'basin', 'campfire', 'grave', 'cores', 'gear', 'web', 'tomb', 'oak'];
  const NPC_SPRITES = ['townsman', 'townswoman', 'hetty', 'hob', 'nell', 'orla', 'aldric', 'tam', 'bettany', 'pim', 'harrow', 'tongueless'];
  const PORTRAITS = ['townsman', 'townswoman', 'harrow', 'hetty', 'hob', 'mags', 'nell', 'orla', 'pim', 'tam', 'quist', 'wren', 'aldric', 'bettany', 'rooke', 'tongueless'];
  const ITEM_SPRITES = ['loot', 'gear', 'chest', 'coil', 'cores'];
  const ITEM_KINDS = ['trinket', 'tonic', 'draught', 'key'];
  const TRIGGERS = ['enter', 'talk', 'pickup'];
  const EFFECTS = ['journal', 'say', 'give', 'gold', 'setFlag', 'spawn'];
  // ---- FORMAT 2 (Phase 227): things to look at and use, counted conditions, acts, questions, voices, the air. Every new thing is a
  // word from a list below, a number held to a range, a local id, or text through T(): never code, markup, a path or an address.
  // A version 1 file is still read by the lists and limits above, letter for letter.
  const LIM2 = Object.assign({}, LIM, { npcs: 16, flags: 48, rules: 32, entities: 96, depth: 12, label: 60, option: 120, options: 8, lines: 6, cardLines: 4, all: 8, of: 16, round: 6, voices: 8, lees: 12, rects: 8, order: 16, flagName: 64, chain: 8 });
  const WALL_TEX2 = WALL_TEX.concat(['t_brick', 't_p97_black', 'p227_niches', 't_p227_basalt', 't_p227_sandrock']);
  const FLOOR_TEX2 = FLOOR_TEX.concat(['t_p227_sand']);
  const seq227 = (name, n) => Array.from({ length: n }, (_, i) => name + (i + 1)), TOOLS227 = seq227('p227_tool', 6);
  const PROPS2 = PROPS.concat(['p9p_bread', 'p9p_kettle', 'p9p_pew', 'p9p_table', 'p97_bedroll', 'p_barrel', 'p_crate', 'p_cart_broken', 'p_bones_small', 'p52_slag', 'p31_coldhearth', 'p73_sheet', 'p58_box',
    'p227_laid', 'p227_laid_quiet', 'p227_fleece', 'p227_lintel', 'p227_basket', 'p227_peg', 'p227_brick', 'p227_hooks', 'p227_reeds', 'p227_staves'], TOOLS227,
  seq227('p227_hook', 7), seq227('p227_hung', 6), seq227('p227_niche', 6), ['p227_gloves', 'p227_rail', 'p227_tally', 'p227_form', 'p227_wax', 'p227_breadbasket', 'p227_mittens', 'p227_count', 'p227_bench',
    'p227_oven', 'p227_stove', 'p227_vent', 'p227_place', 'p227_cups', 'p227_silica', 'p227_board', 'p227_board2', 'p227_bales', 'p227_waypost', 'p227_waypost2', 'p227_tally2', 'p227_brazier', 'p227_salt', 'p227_waybill', 'p227_chalk', 'p227_camelbell', 'p227_coat', 'p227_scratches', 'p227_ring', 'p9p_boots']);
  PROPS2.push('p227_ash', 'p227_sandfall', 'p227_sacks', 'p227_bones', 'p227_camel', 'p227_roll', 'p227_marker', 'p227_fare');   // (builder C) js/props227b.js
  const NPC_SPRITES2 = NPC_SPRITES.concat(['sexton', 'p60_man_a', 'p60_man_b', 'p60_man_c', 'p60_wom_a', 'p60_wom_b', 'p150_farmer', 'p150_farmwife', 'p150_picker', 'p150_drover']);
  NPC_SPRITES2.push('p227_muty', 'p227_frieda', 'p227_berta', 'p227_hannelore', 'p227_ilka', 'p227_alma', 'p227_wilhelm', 'p227_jost', 'p227_emil', 'p227_emil_held', 'p227_soraya');   // (builder C) painted by js/props227b.js as soon as the pictures are in
  const PORTRAITS2 = PORTRAITS.concat(['own_orrin']);
  const ITEM_SPRITES2 = ITEM_SPRITES.concat(TOOLS227, ['p227_gloves', 'p227_silica', 'p227_waybill', 'p227_fleece']);
  const TRIGGERS2 = TRIGGERS.concat(['use', 'slain', 'state']);
  const EFFECTS2 = EFFECTS.concat(['act', 'ask', 'take', 'card']);
  const KEPT = [208.5, 417, 834];   // the Dial's own note, 417, and its octaves: nobody hears it down here
  const VOICES = ['hum', 'drip', 'steps', 'knock', 'beat', 'hiss', 'silence'];
  const POSES = ['stand', 'sit'], DOES = ['none', 'rub', 'tear'], CARRIES = ['none', 'bread'], CHORDS = ['fifth', 'fourth', 'tritone'];
  const ROOM_KINDS = ['work', 'home', 'hall', 'inn', 'shop', 'library', 'chapel', 'barn'], SEATS = ['none', 'bench', 'chair', 'stool'], OPENS = ['always', 'reach'];
  const V1 = { v: 1, LIM, WALL_TEX, FLOOR_TEX, PROPS, NPC_SPRITES, PORTRAITS, ITEM_SPRITES, TRIGGERS, EFFECTS };
  const V2 = { v: 2, LIM: LIM2, WALL_TEX: WALL_TEX2, FLOOR_TEX: FLOOR_TEX2, PROPS: PROPS2, NPC_SPRITES: NPC_SPRITES2, PORTRAITS: PORTRAITS2, ITEM_SPRITES: ITEM_SPRITES2, TRIGGERS: TRIGGERS2, EFFECTS: EFFECTS2, VOICES, POSES, DOES, CARRIES, CHORDS, ROOM_KINDS, SEATS, OPENS };
  const STATIC_ITEMS = ['tonic', 'honey', 'pellets', 'sovereigns'];
  const ID_RE = /^[a-z][a-z0-9_]{0,23}$/;
  const MODID_RE = /^[a-z][a-z0-9_]{2,23}$/;
  const VER_RE = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;
  // markup, entities, backslashes, backticks, control and bidi-override characters
  const BAD_TEXT = /[<>&`\\\u0000-\u001f\u007f-\u009f\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069\ufeff]/;
  const BAD_URL = /\b(?:javascript|vbscript)\s*:/i;
  const FORBIDDEN_KEYS = ['__proto__', 'constructor', 'prototype'];
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const clampN = (v, a, b) => (v < a ? a : v > b ? b : v);
  const r2 = v => Math.round(v * 100) / 100;

  // Live catalogs: textures and sprites must exist in the engine, items in ITEMS. Falls back to the static
  // lists when run outside the game (a Node check of the validator).
  function liveHas(kind, name) {
    try {
      if (typeof Engine === 'undefined' || !Engine) return true;
      const t = kind === 'tex' ? Engine.textures : Engine.sprites; return !t || has(t, name);
    } catch (e) { return true; }
  }
  function catalogItems() {
    if (typeof ITEMS === 'undefined') return STATIC_ITEMS.slice();
    const out = [];
    for (const id of Object.keys(ITEMS)) {
      if (id.indexOf('mod:') === 0) continue; // a mod item is never a "catalog" item
      const it = ITEMS[id]; if (!it || it.key || it.armor || it.weapon) continue;
      if (id === 'sovereigns' || it.valuable || it.use === 'heal' || it.use === 'voice' || it.use === 'ammo') out.push(id);
    }
    return out;
  }
  function enemyBaseOk(id) { return ENEMY_BASES.includes(id) && (typeof ENEMIES === 'undefined' || has(ENEMIES, id)); }

  // ------------------------------------------------------------------ validator
  // F: the lists and limits of the file's own version. refs: every id in the pack. asks / sets: the flags its conditions read and its rules write.
  function Report(F) { this.errors = []; this.warnings = []; this.F = F || V1; this.refs = { maps: new Set(), enemies: new Set(), items: new Set(), npcs: new Set(), things: new Set(), foes: new Set() }; this.asks = new Map(); this.sets = new Set(); }
  Report.prototype.err = function (path, msg) { if (this.errors.length < LIM.errors) this.errors.push(path + ': ' + msg); else if (this.errors.length === LIM.errors) this.errors.push('...and more errors'); };
  Report.prototype.warn = function (path, msg) { if (this.warnings.length < LIM.errors) this.warnings.push(path + ': ' + msg); };

  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  // Structural scan: depth, node count, forbidden keys, non-JSON types, oversized strings.
  function scan(root, rp) {
    let nodes = 0; const stack = [[root, 0, '$']];
    while (stack.length) {
      const [v, d, p] = stack.pop();
      if (++nodes > LIM.nodes) { rp.err(p, 'too many values in the file'); return false; }
      if (d > rp.F.LIM.depth) { rp.err(p, 'nested too deeply'); return false; }
      const t = typeof v;
      if (v === null || t === 'boolean') continue;
      if (t === 'number') { if (!isFinite(v)) { rp.err(p, 'numbers must be finite'); return false; } continue; }
      if (t === 'string') { if (v.length > LIM.str) { rp.err(p, 'string far too long'); return false; } continue; }
      if (t !== 'object') { rp.err(p, 'only JSON data is allowed (found ' + t + ')'); return false; }
      if (Array.isArray(v)) { if (v.length > 5000) { rp.err(p, 'array too long'); return false; } for (let i = 0; i < v.length; i++) stack.push([v[i], d + 1, p + '[' + i + ']']); continue; }
      const proto = Object.getPrototypeOf(v);
      if (proto !== Object.prototype && proto !== null) { rp.err(p, 'not a plain object'); return false; }
      for (const k of Object.keys(v)) {
        if (FORBIDDEN_KEYS.includes(k)) { rp.err(p, 'forbidden key "' + k + '"'); return false; }
        stack.push([v[k], d + 1, p + '.' + k]);
      }
    }
    return true;
  }
  function T(rp, v, path, max, o) {
    o = o || {};
    if (v === undefined) { if (o.opt) return undefined; rp.err(path, 'required'); return undefined; }
    if (typeof v !== 'string') { rp.err(path, 'must be text'); return undefined; }
    const s = v.replace(/\s+/g, ' ').trim();
    if (!s && !o.empty) { rp.err(path, 'must not be empty'); return undefined; }
    if (s.length > max) { rp.err(path, 'too long (max ' + max + ' characters)'); return undefined; }
    if (BAD_TEXT.test(s)) { rp.err(path, 'markup, backslashes and control characters are not allowed in text'); return undefined; }
    if (rp.F === V2 && /[\u00ad\u061c\u180e\u200b-\u200d\u2060-\u2065\u206a-\u206f\ufff9-\ufffb]/.test(s)) { rp.err(path, 'invisible characters are not allowed in text'); return undefined; }
    if (BAD_URL.test(s)) { rp.err(path, 'script addresses are not allowed'); return undefined; }
    return s;
  }
  // mode 'clamp': out of range -> warning + clamp. mode 'strict' (default): out of range -> error.
  function N(rp, v, path, lo, hi, o) {
    o = o || {};
    if (v === undefined) { if (o.def !== undefined) return o.def; if (o.opt) return undefined; rp.err(path, 'required'); return undefined; }
    if (typeof v !== 'number' || !isFinite(v)) { rp.err(path, 'must be a number'); return undefined; }
    if (o.int && !Number.isInteger(v)) { if (o.clamp) v = Math.round(v); else { rp.err(path, 'must be a whole number'); return undefined; } }
    if (v < lo || v > hi) {
      if (o.clamp) { rp.warn(path, 'clamped into ' + lo + '..' + hi); v = clampN(v, lo, hi); } else { rp.err(path, 'out of range (' + lo + '..' + hi + ')'); return undefined; }
    }
    return o.int ? v : r2(v);
  }
  function E(rp, v, path, list, def) {
    if (v === undefined) { if (def !== undefined) return def; rp.err(path, 'required'); return undefined; }
    if (typeof v !== 'string' || !list.includes(v)) { rp.err(path, list.length > 24 ? 'is not on the list of names a pack may use (docs/mods.md)' : 'must be one of: ' + list.join(', ')); return undefined; }
    return v;
  }
  function ID(rp, v, path, re) {
    if (v === undefined) { rp.err(path, 'required'); return undefined; }
    if (typeof v !== 'string' || !(re || ID_RE).test(v)) { rp.err(path, 'must be lowercase letters, digits and underscores, starting with a letter'); return undefined; }
    return v;
  }
  function OBJ(rp, v, path, allowed) {
    if (!isObj(v)) { rp.err(path, 'must be an object'); return null; }
    for (const k of Object.keys(v)) if (!allowed.includes(k)) rp.err(path + '.' + k, 'unknown field (not part of the schema)');
    return v;
  }
  function ARR(rp, v, path, max, opt) {
    if (v === undefined) { if (!opt) rp.err(path, 'required'); return []; }
    if (!Array.isArray(v)) { rp.err(path, 'must be a list'); return []; }
    if (v.length > max) { rp.err(path, 'too many entries (max ' + max + ')'); return v.slice(0, max); }
    return v;
  }

  // A name that is on the list but has no picture in this copy of the game. In a version 1 file that is an error, as it always was;
  // a version 2 pack may be younger than the game that opens it, so it says so and the map does without (buildMap, furnish).
  function pic(rp, kind, name, path) {
    if (!name || liveHas(kind, name)) return;
    if (rp.F === V1) rp.err(path, kind === 'tex' ? 'unknown texture' : 'unknown sprite');
    else if (typeof G !== 'undefined' && G.player) rp.warn(path, 'this game has no picture "' + name + '"; it is left out');
  }
  // ---- conditions: { flag, is }, and in version 2 also { all: [those], atLeast: { n, of: [flags] } }
  function vOne(rp, c, path) {
    if (!OBJ(rp, c, path, ['flag', 'is'])) return { flag: undefined, is: true };
    const f = ID(rp, c.flag, path + '.flag'); if (f && !rp.asks.has(f)) rp.asks.set(f, path);
    const is = c.is === undefined ? true : c.is; if (typeof is !== 'boolean') rp.err(path + '.is', 'must be true or false');
    return { flag: f, is };
  }
  function vCond(rp, c, path) {
    if (rp.F === V1 || !isObj(c) || (c.all === undefined && c.atLeast === undefined)) return vOne(rp, c, path);
    OBJ(rp, c, path, ['all', 'atLeast']); const o = {};
    if (c.all !== undefined) { o.all = ARR(rp, c.all, path + '.all', LIM2.all).map((x, i) => vOne(rp, x, path + '.all[' + i + ']')); if (!o.all.length) rp.err(path + '.all', 'needs at least one condition'); }
    if (c.atLeast !== undefined && OBJ(rp, c.atLeast, path + '.atLeast', ['n', 'of'])) {
      const of = [], p = path + '.atLeast';
      ARR(rp, c.atLeast.of, p + '.of', LIM2.of).forEach((f, i) => { const q = p + '.of[' + i + ']', id = ID(rp, f, q); if (!id) return; if (of.includes(id)) rp.err(q, 'the same flag twice'); if (!rp.asks.has(id)) rp.asks.set(id, q); of.push(id); });
      o.atLeast = { n: N(rp, c.atLeast.n, p + '.n', 1, Math.max(1, of.length), { int: true }), of };
    }
    return o;
  }
  const flagOut = (rp, v, path) => { const f = ID(rp, v, path); if (f) rp.sets.add(f); return f; };
  const B = (rp, v, path, def) => { if (v === undefined) return def; if (typeof v !== 'boolean') { rp.err(path, 'must be true or false'); return def; } return v; };
  const put = (o, k, v) => { if (v !== undefined) o[k] = v; };
  // ---- a voice, on a thing, a foe or a place: which of the game's own sounds, how high, how loud, how far
  function vVoice(rp, v, path, more) {
    if (!OBJ(rp, v, path, ['kind', 'hz', 'level', 'reach', 'every', 'if'].concat(more || []))) return undefined;
    const o = { kind: E(rp, v.kind, path + '.kind', VOICES) };
    if (v.hz !== undefined) { const l = Array.isArray(v.hz) ? v.hz : [v.hz]; if (l.length < 1 || l.length > 2) rp.err(path + '.hz', 'one or two notes'); o.hz = l.slice(0, 2).map((n, i) => N(rp, n, path + '.hz[' + i + ']', 40, 900)); if (o.hz.some(h => KEPT.some(n => Math.abs(h - n) <= 1))) rp.err(path + '.hz', 'the books keep that note'); } else if (o.kind === 'hum') rp.err(path + '.hz', 'a hum needs its note');
    o.level = N(rp, v.level, path + '.level', 0.1, 1, { clamp: true, def: 0.5 });
    if (v.reach === 'map') { if (o.kind !== 'beat') rp.err(path + '.reach', 'only a beat is heard over the whole map'); o.reach = 'map'; } else o.reach = N(rp, v.reach, path + '.reach', 2, 16, { clamp: true, def: 8 });
    put(o, 'every', N(rp, v.every, path + '.every', 2, 30, { clamp: true, opt: true }));
    if (v.if !== undefined) o.if = vCond(rp, v.if, path + '.if');
    return o;
  }
  // ---- enemies
  function vEnemy(rp, e, path) {
    if (!OBJ(rp, e, path, ['id', 'base', 'name', 'hp', 'dmg', 'speed', 'reach', 'scale', 'xp', 'desc'])) return null;
    const o = {};
    o.id = ID(rp, e.id, path + '.id');
    o.base = E(rp, e.base, path + '.base', ENEMY_BASES);
    if (o.base && !enemyBaseOk(o.base)) rp.err(path + '.base', 'this game has no enemy "' + o.base + '"');
    o.name = T(rp, e.name, path + '.name', LIM.name);
    o.hp = N(rp, e.hp, path + '.hp', 1, 250, { int: true, clamp: true });
    let dmg = e.dmg;
    if (!Array.isArray(dmg) || dmg.length !== 2) { rp.err(path + '.dmg', 'must be [low, high]'); } else {
      let a = N(rp, dmg[0], path + '.dmg[0]', 0, 30, { int: true, clamp: true }), b = N(rp, dmg[1], path + '.dmg[1]', 0, 30, { int: true, clamp: true });
      if (a !== undefined && b !== undefined) { if (a > b) { rp.warn(path + '.dmg', 'low was above high; swapped'); const t = a; a = b; b = t; } o.dmg = [a, b]; }
    }
    o.speed = N(rp, e.speed, path + '.speed', 0.3, 2.6, { clamp: true });
    const reach = N(rp, e.reach, path + '.reach', 0.7, 1.8, { clamp: true, opt: true }); if (reach !== undefined) o.reach = reach;
    const scale = N(rp, e.scale, path + '.scale', 0.5, 1.5, { clamp: true, opt: true }); if (scale !== undefined) o.scale = scale;
    const xp = N(rp, e.xp, path + '.xp', 0, 200, { int: true, clamp: true, opt: true }); if (xp !== undefined) o.xp = xp;
    const desc = T(rp, e.desc, path + '.desc', LIM.desc, { opt: true }); if (desc !== undefined) o.desc = desc;
    return o;
  }
  // ---- items
  function vItem(rp, it, path) {
    if (!OBJ(rp, it, path, ['id', 'name', 'desc', 'kind', 'sprite', 'n', 'value'].concat(rp.F === V2 ? ['burden', 'the'] : []))) return null;
    const o = {};
    o.id = ID(rp, it.id, path + '.id');
    o.name = T(rp, it.name, path + '.name', LIM.name);
    o.desc = T(rp, it.desc, path + '.desc', LIM.desc);
    o.kind = E(rp, it.kind, path + '.kind', ITEM_KINDS);
    const sp = it.sprite === undefined ? 'loot' : it.sprite;
    o.sprite = E(rp, sp, path + '.sprite', rp.F.ITEM_SPRITES); pic(rp, 'spr', o.sprite, path + '.sprite');
    if (o.kind === 'tonic' || o.kind === 'draught') o.n = N(rp, it.n, path + '.n', 1, 30, { int: true, clamp: true, def: 10 });
    else if (it.n !== undefined) rp.err(path + '.n', 'only tonics and draughts have n');
    if (o.kind === 'trinket') o.value = N(rp, it.value, path + '.value', 1, 50, { int: true, clamp: true, def: 5 });
    else if (it.value !== undefined) rp.err(path + '.value', 'only trinkets have a value');
    if (rp.F === V2) put(o, 'the', B(rp, it.the, path + '.the'));
    const b = it.burden, bp = path + '.burden';   // (version 2) it is heard while you carry it
    if (b !== undefined && rp.F === V2 && OBJ(rp, b, bp, ['hum', 'run', 'struck', 'blow', 'knock', 'noise', 'says', 'flag', 'still'])) {
      const x = o.burden = {};
      put(x, 'hum', N(rp, b.hum, bp + '.hum', 0, 2, { opt: true })); put(x, 'run', B(rp, b.run, bp + '.run')); put(x, 'struck', B(rp, b.struck, bp + '.struck')); put(x, 'blow', B(rp, b.blow, bp + '.blow'));
      put(x, 'knock', N(rp, b.knock, bp + '.knock', 0, 8, { opt: true })); put(x, 'noise', N(rp, b.noise, bp + '.noise', 0, 5, { opt: true }));
      put(x, 'says', T(rp, b.says, bp + '.says', LIM2.text, { opt: true })); if (b.flag !== undefined) x.flag = flagOut(rp, b.flag, bp + '.flag');
      if (b.still !== undefined && OBJ(rp, b.still, bp + '.still', ['says', 'flag'])) x.still = { says: T(rp, b.still.says, bp + '.still.says', LIM2.text), flag: flagOut(rp, b.still.flag, bp + '.still.flag') };
    }
    return o;
  }
  // ---- NPCs
  function vNpc(rp, n, path) {
    if (!OBJ(rp, n, path, ['id', 'name', 'sprite', 'portrait', 'greet'].concat(rp.F === V2 ? ['own'] : []))) return null;
    const o = {};
    o.id = ID(rp, n.id, path + '.id');
    o.name = T(rp, n.name, path + '.name', LIM.name);
    o.sprite = E(rp, n.sprite, path + '.sprite', rp.F.NPC_SPRITES); if (rp.F === V1) pic(rp, 'spr', o.sprite, path + '.sprite');   // (some of version 2's people are painted when a game begins: furnish() looks again)
    o.portrait = E(rp, n.portrait, path + '.portrait', rp.F.PORTRAITS);
    o.greet = T(rp, n.greet, path + '.greet', LIM.text);
    if (rp.F === V2) put(o, 'own', B(rp, n.own, path + '.own'));
    return o;
  }

  // ---- maps
  const WALKABLE = '.SDX';
  function vMap(rp, m, path) {
    if (!OBJ(rp, m, path, ['id', 'name', 'w', 'h', 'floor', 'ceil', 'walls', 'rows', 'ambient', 'fog', 'music', 'startDir', 'entities'].concat(rp.F === V2 ? ['danger', 'open', 'wallWords', 'floor2', 'room', 'voices', 'air', 'swell'] : []))) return null;
    const o = {}, F = rp.F, two = F === V2;
    o.id = ID(rp, m.id, path + '.id');
    o.name = T(rp, m.name, path + '.name', LIM.name);
    o.w = N(rp, m.w, path + '.w', LIM.mapMin, LIM.mapMax, { int: true });
    o.h = N(rp, m.h, path + '.h', LIM.mapMin, LIM.mapMax, { int: true });
    o.floor = E(rp, m.floor, path + '.floor', F.FLOOR_TEX, 't_flag');
    o.ceil = m.ceil === null ? null : E(rp, m.ceil, path + '.ceil', CEIL_TEX, 't_stone');
    for (const k of ['floor', 'ceil']) pic(rp, 'tex', o[k], path + '.' + k);
    // wall palette
    const walls = ARR(rp, m.walls, path + '.walls', LIM.walls);
    const wtex = [];
    walls.forEach((t, i) => {
      const v = E(rp, t, path + '.walls[' + i + ']', F.WALL_TEX);
      if (v) { if (wtex.includes(v)) rp.err(path + '.walls[' + i + ']', 'duplicate texture'); pic(rp, 'tex', v, path + '.walls[' + i + ']'); }
      wtex.push(v);
    });
    o.ambient = N(rp, m.ambient, path + '.ambient', 0, 0.5, { clamp: true, def: 0.18 });
    o.fog = N(rp, m.fog, path + '.fog', 4, 24, { clamp: true, def: 12 });
    o.music = E(rp, m.music, path + '.music', MUSIC, 'dungeon');
    const sd = m.startDir === undefined ? 0 : m.startDir;
    o.startDir = [0, 90, 180, 270].includes(sd) ? sd : (rp.err(path + '.startDir', 'must be 0, 90, 180 or 270'), undefined);
    // grid
    const rows = ARR(rp, m.rows, path + '.rows', LIM.mapMax);
    let grid = null, sx = -1, sy = -1, xx = -1, xy = -1, bad = false;
    if (o.w && o.h) {
      if (rows.length !== o.h) { rp.err(path + '.rows', 'needs exactly h (' + o.h + ') rows'); bad = true; }
      grid = [];
      for (let y = 0; y < Math.min(rows.length, o.h) && !bad; y++) {
        const r = rows[y];
        if (typeof r !== 'string' || r.length !== o.w) { rp.err(path + '.rows[' + y + ']', 'must be text exactly w (' + o.w + ') characters wide'); bad = true; break; }
        const line = [];
        for (let x = 0; x < o.w; x++) {
          const ch = r[x];
          if (ch === '.' || ch === 'D') line.push(ch);
          else if (ch === 'S') { if (sx >= 0) { rp.err(path + '.rows', 'more than one start (S)'); bad = true; } sx = x; sy = y; line.push(ch); }
          else if (ch === 'X') { if (xx >= 0) { rp.err(path + '.rows', 'more than one exit (X)'); bad = true; } xx = x; xy = y; line.push(ch); }
          else if (ch >= '1' && ch <= '8') { const idx = +ch - 1; if (idx >= wtex.length || !wtex[idx]) { rp.err(path + '.rows[' + y + ']', 'wall "' + ch + '" is not in the walls list'); bad = true; } line.push(ch); }
          else { rp.err(path + '.rows[' + y + ']', 'unknown cell character "' + (ch.length ? ch.charCodeAt(0) < 32 ? '?' : ch : '?') + '" (use . 1-8 D S X)'); bad = true; break; }
        }
        grid.push(line);
        if (bad) break;
      }
      if (!bad) {
        if (sx < 0) rp.err(path + '.rows', 'needs a start (S)');
        if (xx < 0) rp.err(path + '.rows', 'needs an exit (X)');
        if (sx >= 0 && xx >= 0 && !reachable(grid, o.w, o.h, sx, sy, xx, xy)) rp.err(path + '.rows', 'the exit cannot be reached from the start');
      }
    }
    // entities
    const ents = ARR(rp, m.entities, path + '.entities', F.LIM.entities, true);
    const outEnts = []; let nEn = 0;
    const cellOk = (x, y) => { if (!grid || bad || grid.length !== o.h) return true; const ch = (grid[Math.floor(y)] || [])[Math.floor(x)]; return ch === '.' || ch === 'S'; };
    // where a person or a foe walks: up to six points of open floor, and how long it stands at each
    const round = (v, p) => {
      if (v === undefined) return undefined;
      const l = ARR(rp, v, p, LIM2.round).map((q, i) => {
        const pp = p + '[' + i + ']'; if (!Array.isArray(q) || q.length < 2 || q.length > 3) { rp.err(pp, 'must be [x, y] or [x, y, wait]'); return null; }
        const x = N(rp, q[0], pp + '[0]', 0.5, (o.w || LIM.mapMax) - 0.5), y = N(rp, q[1], pp + '[1]', 0.5, (o.h || LIM.mapMax) - 0.5), w = N(rp, q[2], pp + '[2]', 0, 60, { clamp: true, def: 0 });
        if (x !== undefined && y !== undefined && !cellOk(x, y)) rp.err(pp, 'sits inside a wall, door or exit cell'); return [x, y, w];
      });
      if (l.length < 2) rp.err(p, 'a round needs at least two points'); return l;
    };
    ents.forEach((e, i) => {
      const p = path + '.entities[' + i + ']';
      if (!isObj(e)) { rp.err(p, 'must be an object'); return; }
      const kind = E(rp, e.kind, p + '.kind', ['enemy', 'item', 'prop', 'npc']);
      const allowed = { enemy: ['kind', 'type', 'modEnemy', 'x', 'y'], item: ['kind', 'item', 'modItem', 'x', 'y'], prop: ['kind', 'sprite', 'x', 'y'], npc: ['kind', 'npc', 'x', 'y'] }[kind];
      if (!allowed) return;
      if (two) allowed.push(...{ enemy: ['id', 'if', 'round', 'listens', 'gift', 'look', 'rest', 'voice'], item: ['if'], prop: ['id', 'label', 'look', 'solid', 'scale', 'glow', 'if', 'voice'], npc: ['if', 'face', 'pose', 'does', 'round', 'carries'] }[kind]);
      OBJ(rp, e, p, allowed);
      const out = { kind };
      const both = (a, b, label) => { if ((e[a] === undefined) === (e[b] === undefined)) { rp.err(p, 'give exactly one of "' + a + '" (game ' + label + ') or "' + b + '" (this mod\'s)'); return false; } return true; };
      if (kind === 'enemy') {
        if (both('type', 'modEnemy', 'enemy')) {
          if (e.type !== undefined) { out.type = E(rp, e.type, p + '.type', ENEMY_BASES); if (out.type && !enemyBaseOk(out.type)) rp.err(p + '.type', 'this game has no enemy "' + out.type + '"'); } else out.modEnemy = ID(rp, e.modEnemy, p + '.modEnemy');
        }
        nEn++;
      } else if (kind === 'item') {
        if (both('item', 'modItem', 'item')) {
          if (e.item !== undefined) { const cat = catalogItems(); out.item = typeof e.item === 'string' && cat.includes(e.item) ? e.item : (rp.err(p + '.item', 'not an item mods may place (' + cat.slice(0, 8).join(', ') + '...)'), undefined); } else out.modItem = ID(rp, e.modItem, p + '.modItem');
        }
      } else if (kind === 'prop') {
        out.sprite = E(rp, e.sprite, p + '.sprite', F.PROPS); pic(rp, 'spr', out.sprite, p + '.sprite');
      } else if (kind === 'npc') out.npc = ID(rp, e.npc, p + '.npc');
      out.x = N(rp, e.x, p + '.x', 0.5, (o.w || LIM.mapMax) - 0.5);
      out.y = N(rp, e.y, p + '.y', 0.5, (o.h || LIM.mapMax) - 0.5);
      if (grid && !bad && out.x !== undefined && out.y !== undefined && grid.length === o.h) {
        const ch = (grid[Math.floor(out.y)] || [])[Math.floor(out.x)];
        if (ch !== '.' && ch !== 'S') rp.err(p, 'sits inside a wall, door, start or exit cell');
      }
      if (two) {
        if (e.id !== undefined) { out.id = ID(rp, e.id, p + '.id'); if (out.id) rp.refs[kind === 'enemy' ? 'foes' : 'things'].add(out.id); }
        put(out, 'label', T(rp, e.label, p + '.label', LIM2.label, { opt: true })); put(out, 'look', T(rp, e.look, p + '.look', LIM2.text, { opt: true }));
        put(out, 'solid', B(rp, e.solid, p + '.solid')); put(out, 'scale', N(rp, e.scale, p + '.scale', 0.3, 1.5, { clamp: true, opt: true })); put(out, 'glow', N(rp, e.glow, p + '.glow', 0, 1, { clamp: true, opt: true }));
        put(out, 'face', N(rp, e.face, p + '.face', 0, 359, { opt: true }));
        for (const [k, list] of [['pose', POSES], ['does', DOES], ['carries', CARRIES]]) if (e[k] !== undefined) out[k] = E(rp, e[k], p + '.' + k, list);
        if (e.gift !== undefined) { out.gift = ID(rp, e.gift, p + '.gift'); }
        if (e.rest !== undefined && OBJ(rp, e.rest, p + '.rest', ['at', 'face', 'if'])) {   // (Phase 228) where he is sat for good, once this holds and nobody sees him
          const a = Array.isArray(e.rest.at) && e.rest.at.length === 2 ? e.rest.at : [], x = N(rp, a[0], p + '.rest.at[0]', 0.5, (o.w || LIM.mapMax) - 0.5), y = N(rp, a[1], p + '.rest.at[1]', 0.5, (o.h || LIM.mapMax) - 0.5);
          if (x !== undefined && y !== undefined && !cellOk(x, y)) rp.err(p + '.rest.at', 'sits inside a wall, door or exit cell');
          out.rest = { at: [x, y], face: N(rp, e.rest.face, p + '.rest.face', 0, 359, { def: 0 }), if: vCond(rp, e.rest.if, p + '.rest.if') };
        }
        put(out, 'round', round(e.round, p + '.round')); put(out, 'listens', B(rp, e.listens, p + '.listens')); if (e.listens && e.round === undefined) rp.err(p + '.listens', 'only a foe on a round goes by ear');
        if (e.voice !== undefined) out.voice = vVoice(rp, e.voice, p + '.voice');
        if (e.if !== undefined) out.if = vCond(rp, e.if, p + '.if');
      }
      outEnts.push(out);
    });
    if (nEn > LIM.enemiesPerMap) rp.err(path + '.entities', 'too many enemies (max ' + LIM.enemiesPerMap + ')');
    // canonical wall order: remap digits to the order of WALL_TEX, keep only used textures
    if (grid && !bad) {
      const used = new Set();
      for (const line of grid) for (const ch of line) if (ch >= '1' && ch <= '8') used.add(wtex[+ch - 1]);
      const canon = F.WALL_TEX.filter(t => used.has(t));
      o.walls = canon;
      o.rows = grid.map(line => line.map(ch => (ch >= '1' && ch <= '8') ? String(canon.indexOf(wtex[+ch - 1]) + 1) : ch).join(''));
    }
    const kindOrder = { enemy: 0, item: 1, prop: 2, npc: 3 };
    // version 2: two things in one place (one there before, one after) must come out in one order, whatever order they went in, or the hash moves
    if (two) { const name = a => String(a.type || a.item || a.sprite || a.npc || a.modEnemy || a.modItem), txt = new Map(outEnts.map(a => [a, name(a) + ' ' + (a.id || '') + ' ' + JSON.stringify(a)])), lt = (a, b) => (a < b ? -1 : a > b ? 1 : 0); outEnts.sort((a, b) => (a.y - b.y) || (a.x - b.x) || (kindOrder[a.kind] - kindOrder[b.kind]) || lt(txt.get(a), txt.get(b))); }
    else outEnts.sort((a, b) => (a.y - b.y) || (a.x - b.x) || (kindOrder[a.kind] - kindOrder[b.kind]) || String(a.type || a.item || a.sprite || a.npc || a.modEnemy || a.modItem).localeCompare(String(b.type || b.item || b.sprite || b.npc || b.modEnemy || b.modItem)));
    o.entities = outEnts;
    if (two) vRoom(rp, m, o, path);
    return o;
  }
  // ---- version 2's own fields of a map: the air, the voices of places, the words of its walls, the room, the door
  function vRoom(rp, m, o, path) {
    const W = o.w || LIM.mapMax, HH = o.h || LIM.mapMax;
    const rect = (q, p) => {
      if (!Array.isArray(q) || q.length !== 4) { rp.err(p, 'must be [x0, y0, x1, y1], whole cells'); return [0, 0, 0, 0]; }
      const a = q.map((v, i) => N(rp, v, p + '[' + i + ']', 0, (i % 2 ? HH : W) - 1, { int: true })); if (a[0] > a[2] || a[1] > a[3]) rp.err(p, 'the first corner must be the smaller'); return a;
    };
    const point = (q, p) => { if (!Array.isArray(q) || q.length !== 2) { rp.err(p, 'must be [x, y]'); return [0, 0]; } return [N(rp, q[0], p + '[0]', 0, W), N(rp, q[1], p + '[1]', 0, HH)]; };
    put(o, 'danger', N(rp, m.danger, path + '.danger', 0, 0.6, { clamp: true, opt: true }));
    if (m.open !== undefined) o.open = E(rp, m.open, path + '.open', OPENS);
    if (m.wallWords !== undefined) {
      const seen = new Set();
      o.wallWords = ARR(rp, m.wallWords, path + '.wallWords', LIM.walls).map((w, i) => {
        const p = path + '.wallWords[' + i + ']'; if (!OBJ(rp, w, p, ['wall', 'text'])) return null;
        const wall = E(rp, w.wall, p + '.wall', WALL_TEX2); if (wall && !(o.walls || []).includes(wall)) rp.err(p + '.wall', 'no wall of this map is made of it'); if (seen.has(wall)) rp.err(p + '.wall', 'the same wall twice'); seen.add(wall);
        return { wall, text: T(rp, w.text, p + '.text', LIM2.text) };
      });
    }
    if (m.floor2 !== undefined && OBJ(rp, m.floor2, path + '.floor2', ['tex', 'rects'])) {
      o.floor2 = { tex: E(rp, m.floor2.tex, path + '.floor2.tex', FLOOR_TEX2), rects: ARR(rp, m.floor2.rects, path + '.floor2.rects', LIM2.rects).map((q, i) => rect(q, path + '.floor2.rects[' + i + ']')) }; pic(rp, 'tex', o.floor2.tex, path + '.floor2.tex');
    }
    if (m.room !== undefined && OBJ(rp, m.room, path + '.room', ['kind', 'ceil', 'seats'])) o.room = { kind: E(rp, m.room.kind, path + '.room.kind', ROOM_KINDS), ceil: N(rp, m.room.ceil, path + '.room.ceil', 1.1, 2.4, { clamp: true, def: 1.3 }), seats: E(rp, m.room.seats, path + '.room.seats', SEATS, 'none') };
    if (m.voices !== undefined) o.voices = ARR(rp, m.voices, path + '.voices', LIM2.voices).map((v, i) => {
      const p = path + '.voices[' + i + ']', q = vVoice(rp, v, p, ['x', 'y']); if (!q) return null;
      q.x = N(rp, v.x, p + '.x', 0, W, { def: q.reach === 'map' ? 0 : undefined }); q.y = N(rp, v.y, p + '.y', 0, HH, { def: q.reach === 'map' ? 0 : undefined }); return q;
    });
    if (m.air !== undefined && OBJ(rp, m.air, path + '.air', ['from', 'to', 'low', 'high'])) o.air = { from: point(m.air.from, path + '.air.from'), to: point(m.air.to, path + '.air.to'), low: N(rp, m.air.low, path + '.air.low', 0, 5, { def: 0 }), high: N(rp, m.air.high, path + '.air.high', 0, 5) };
    if (m.swell !== undefined && OBJ(rp, m.swell, path + '.swell', ['every', 'warn', 'lasts', 'order', 'lees', 'then'])) {
      const s = m.swell, p = path + '.swell', x = o.swell = { every: N(rp, s.every, p + '.every', 12, 60), warn: N(rp, s.warn, p + '.warn', 1, 6, { def: 3 }), lasts: N(rp, s.lasts, p + '.lasts', 2, 12, { def: 8 }) };
      x.order = ARR(rp, s.order, p + '.order', LIM2.order).map((c, i) => E(rp, c, p + '.order[' + i + ']', CHORDS)); if (!x.order.length) rp.err(p + '.order', 'needs at least one chord');
      x.lees = ARR(rp, s.lees, p + '.lees', LIM2.lees, true).map((q, i) => rect(q, p + '.lees[' + i + ']'));
      const fits = (n, q) => { if (n !== undefined && x.warn !== undefined && x.lasts !== undefined && n < x.warn + x.lasts + 1) rp.err(q, 'is shorter than the warning and the chord'); }; fits(x.every, p + '.every');
      if (s.then !== undefined && OBJ(rp, s.then, p + '.then', ['if', 'every'])) { if (s.then.if === undefined) rp.err(p + '.then.if', 'required'); x.then = { if: vCond(rp, s.then.if || {}, p + '.then.if'), every: N(rp, s.then.every, p + '.then.every', 12, 60) }; fits(x.then.every, p + '.then.every'); }
    }
  }
  function reachable(grid, w, h, sx, sy, xx, xy) {
    const seen = new Uint8Array(w * h), q = [sy * w + sx]; seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop(), x = i % w, y = (i / w) | 0;
      if (x === xx && y === xy) return true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx; if (seen[j] || WALKABLE.indexOf(grid[ny][nx]) < 0) continue; seen[j] = 1; q.push(j);
      }
    }
    return false;
  }

  // ---- quests
  function vQuest(rp, q, path) {
    const refs = rp.refs, F = rp.F, two = F === V2;
    if (!OBJ(rp, q, path, ['id', 'title', 'rules'])) return null;
    const o = { id: ID(rp, q.id, path + '.id'), title: T(rp, q.title, path + '.title', LIM.name), rules: [] };
    const rules = ARR(rp, q.rules, path + '.rules', F.LIM.rules); const seen = new Set();
    rules.forEach((r, i) => {
      const p = path + '.rules[' + i + ']';
      if (!OBJ(rp, r, p, ['id', 'when', 'if', 'once', 'then'])) return;
      const out = { id: ID(rp, r.id, p + '.id') };
      if (out.id) { if (seen.has(out.id)) rp.err(p + '.id', 'duplicate rule id'); seen.add(out.id); }
      // trigger
      const w = r.when;
      if (OBJ(rp, w, p + '.when', ['type', 'map', 'x', 'y', 'r', 'npc', 'item', 'modItem'].concat(two ? ['thing', 'foe'] : []))) {
        const type = E(rp, w.type, p + '.when.type', F.TRIGGERS);
        const ww = { type };
        if (type === 'enter') {
          ww.map = ID(rp, w.map, p + '.when.map'); if (ww.map && !refs.maps.has(ww.map)) rp.err(p + '.when.map', 'no such map in this mod');
          ww.x = N(rp, w.x, p + '.when.x', 0, LIM.mapMax, { clamp: true }); ww.y = N(rp, w.y, p + '.when.y', 0, LIM.mapMax, { clamp: true });
          ww.r = N(rp, w.r, p + '.when.r', 0.5, 8, { clamp: true, def: 1.5 });
          for (const k of ['npc', 'item', 'modItem']) if (w[k] !== undefined) rp.err(p + '.when.' + k, 'not used by an enter trigger');
        } else if (type === 'talk') {
          ww.npc = ID(rp, w.npc, p + '.when.npc'); if (ww.npc && !refs.npcs.has(ww.npc)) rp.err(p + '.when.npc', 'no such NPC in this mod');
          for (const k of ['map', 'x', 'y', 'r', 'item', 'modItem']) if (w[k] !== undefined) rp.err(p + '.when.' + k, 'not used by a talk trigger');
        } else if (type === 'pickup') {
          if ((w.item === undefined) === (w.modItem === undefined)) rp.err(p + '.when', 'give exactly one of item or modItem');
          else if (w.item !== undefined) { const cat = catalogItems(); if (typeof w.item === 'string' && cat.includes(w.item)) ww.item = w.item; else rp.err(p + '.when.item', 'not a catalog item mods may reference'); }
          else { ww.modItem = ID(rp, w.modItem, p + '.when.modItem'); if (ww.modItem && !refs.items.has(ww.modItem)) rp.err(p + '.when.modItem', 'no such item in this mod'); }
          for (const k of ['map', 'x', 'y', 'r', 'npc']) if (w[k] !== undefined) rp.err(p + '.when.' + k, 'not used by a pickup trigger');
        } else if (two && type) {
          if (type === 'use' && w.npc !== undefined) { ww.npc = ID(rp, w.npc, p + '.when.npc'); if (ww.npc && !refs.npcs.has(ww.npc)) rp.err(p + '.when.npc', 'no such NPC in this mod'); if (w.thing !== undefined) rp.err(p + '.when', 'give a thing or an npc, not both'); }
          else if (type === 'use') { ww.thing = ID(rp, w.thing, p + '.when.thing'); if (ww.thing && !refs.things.has(ww.thing)) rp.err(p + '.when.thing', 'no thing in this mod has that id'); }
          if (type === 'slain') { ww.foe = ID(rp, w.foe, p + '.when.foe'); if (ww.foe && !refs.foes.has(ww.foe)) rp.err(p + '.when.foe', 'no foe in this mod has that id'); }
          for (const k of ['map', 'x', 'y', 'r', 'npc', 'item', 'modItem']) if (w[k] !== undefined && !(k === 'npc' && type === 'use')) rp.err(p + '.when.' + k, 'not used by a ' + type + ' trigger');
        }
        if (two) for (const [k, t] of [['thing', 'use'], ['foe', 'slain']]) if (w[k] !== undefined && type !== t) rp.err(p + '.when.' + k, 'only a ' + t + ' trigger has it');
        out.when = ww;
      }
      if (r.if !== undefined) {
        if (isObj(r.if)) out.if = vCond(rp, r.if, p + '.if'); else rp.err(p + '.if', 'must be an object');
      } else if (out.when && out.when.type === 'state') rp.err(p + '.if', 'a state rule needs the state it waits for');
      out.once = r.once === undefined ? true : r.once; if (typeof out.once !== 'boolean') rp.err(p + '.once', 'must be true or false');
      out.then = [];
      const eff = ARR(rp, r.then, p + '.then', LIM.effects);
      if (!eff.length) rp.err(p + '.then', 'needs at least one effect');
      let risky = false;
      eff.forEach((f, j) => {
        const ep = p + '.then[' + j + ']';
        if (!isObj(f)) { rp.err(ep, 'must be an object'); return; }
        const d = E(rp, f.do, ep + '.do', F.EFFECTS); if (!d) return;
        const allowed = { journal: ['do', 'text'], say: ['do', 'text'], give: ['do', 'item', 'modItem', 'n'], gold: ['do', 'amount'], setFlag: ['do', 'flag'], spawn: ['do', 'map', 'type', 'modEnemy', 'x', 'y'], act: ['do', 'seconds', 'lines', 'flag', 'broken'], ask: ['do', 'text', 'options'], take: ['do', 'modItem'], card: ['do', 'title', 'lines'].concat(two ? ['after'] : []) }[d];
        OBJ(rp, f, ep, allowed);
        const x = { do: d };
        if (d === 'journal' || d === 'say') x.text = T(rp, f.text, ep + '.text', LIM.text);
        else if (d === 'give') {
          risky = true;
          if ((f.item === undefined) === (f.modItem === undefined)) rp.err(ep, 'give exactly one of item or modItem');
          else if (f.item !== undefined) { const cat = catalogItems().filter(i => i !== 'sovereigns'); if (typeof f.item === 'string' && cat.includes(f.item)) x.item = f.item; else rp.err(ep + '.item', 'not a catalog item mods may give (use gold for sovereigns)'); }
          else { x.modItem = ID(rp, f.modItem, ep + '.modItem'); if (x.modItem && !refs.items.has(x.modItem)) rp.err(ep + '.modItem', 'no such item in this mod'); }
          x.n = N(rp, f.n, ep + '.n', 1, 3, { int: true, clamp: true, def: 1 });
        } else if (d === 'gold') { risky = true; x.amount = N(rp, f.amount, ep + '.amount', 1, 50, { int: true, clamp: true }); }
        else if (d === 'setFlag') { x.flag = ID(rp, f.flag, ep + '.flag'); if (x.flag) rp.sets.add(x.flag); }
        else if (d === 'spawn') {
          risky = true;
          x.map = ID(rp, f.map, ep + '.map'); if (x.map && !refs.maps.has(x.map)) rp.err(ep + '.map', 'no such map in this mod');
          if ((f.type === undefined) === (f.modEnemy === undefined)) rp.err(ep, 'give exactly one of type or modEnemy');
          else if (f.type !== undefined) { x.type = E(rp, f.type, ep + '.type', ENEMY_BASES); if (x.type && !enemyBaseOk(x.type)) rp.err(ep + '.type', 'this game has no enemy "' + x.type + '"'); }
          else { x.modEnemy = ID(rp, f.modEnemy, ep + '.modEnemy'); if (x.modEnemy && !refs.enemies.has(x.modEnemy)) rp.err(ep + '.modEnemy', 'no such enemy in this mod'); }
          x.x = N(rp, f.x, ep + '.x', 0.5, LIM.mapMax - 0.5, { clamp: true }); x.y = N(rp, f.y, ep + '.y', 0.5, LIM.mapMax - 0.5, { clamp: true });
        }
        else if (d === 'act') {
          x.seconds = N(rp, f.seconds, ep + '.seconds', 1, 20, { clamp: true }); x.lines = ARR(rp, f.lines, ep + '.lines', LIM2.lines, true).map((t, k) => T(rp, t, ep + '.lines[' + k + ']', LIM2.text));
          x.flag = flagOut(rp, f.flag, ep + '.flag'); put(x, 'broken', T(rp, f.broken, ep + '.broken', LIM2.text, { opt: true }));
        } else if (d === 'ask') {
          x.text = T(rp, f.text, ep + '.text', LIM2.text); const opts = ARR(rp, f.options, ep + '.options', LIM2.options); if (!opts.length) rp.err(ep + '.options', 'needs at least one');
          x.options = opts.map((q, k) => {
            const qp = ep + '.options[' + k + ']', a = {}; if (!OBJ(rp, q, qp, ['text', 'say', 'flag', 'if'])) return a;
            a.text = T(rp, q.text, qp + '.text', LIM2.option); put(a, 'say', T(rp, q.say, qp + '.say', LIM2.text, { opt: true })); if (q.flag !== undefined) a.flag = flagOut(rp, q.flag, qp + '.flag'); if (q.if !== undefined) a.if = vCond(rp, q.if, qp + '.if'); return a;
          });
        } else if (d === 'take') { x.modItem = ID(rp, f.modItem, ep + '.modItem'); if (x.modItem && !refs.items.has(x.modItem)) rp.err(ep + '.modItem', 'no such item in this mod'); }
        else if (d === 'card') { x.title = T(rp, f.title, ep + '.title', LIM2.label); x.lines = ARR(rp, f.lines, ep + '.lines', LIM2.cardLines).map((t, k) => T(rp, t, ep + '.lines[' + k + ']', LIM2.text)); if (!x.lines.length) rp.err(ep + '.lines', 'needs at least one'); const wait = N(rp, f.after, ep + '.after', 0, 4, { clamp: true, opt: true }); if (wait) x.after = wait; }
        out.then.push(x);
      });
      if (out.once !== false && out.then.some(x => x.do === 'act')) rp.err(p + '.once', 'a rule with an act must say once: false, so that a broken act can be tried again (let its `if` ask that the flag is not yet set)');
      if (out.then.filter(x => x.after).length > 1) rp.err(p + '.then', 'only one card to a rule may have an `after`');
      for (const k of ['act', 'ask']) if (out.then.filter(x => x.do === k).length > 1) rp.err(p + '.then', 'only one ' + k + ' to a rule');
      if (out.once === false && out.when && (out.when.type === 'state' || out.when.type === 'slain')) rp.err(p + '.once', 'a ' + out.when.type + ' rule fires once');
      if (out.once === false && risky) rp.err(p + '.once', 'rules that give items, give gold or spawn enemies must be once:true');
      o.rules.push(out);
    });
    return o;
  }

  // The flags a condition waits for to be TRUE: only those can set a state rule going.
  const waitsFor = c => !c ? [] : c.flag ? (c.is ? [c.flag] : []) : (c.all || []).filter(x => x.is).map(x => x.flag).concat(c.atLeast ? c.atLeast.of : []);
  // What only the whole file can show: a flag nothing sets, a name too long for co-op, state rules that set each other going.
  function vWhole(rp, mod) {
    for (const [f, p] of rp.asks) if (!rp.sets.has(f)) rp.err(p, 'nothing in this mod ever sets the flag "' + f + '"');
    const long = (k, p) => { if (k.length > LIM2.flagName) rp.err(p, 'its full name, ' + k + ', is too long (max ' + LIM2.flagName + '): shorten the ids'); };
    for (const f of rp.sets) long('mod:' + mod.id + ':f_' + f, '$.quests');
    const st = [], keys = new Set();
    (mod.quests || []).forEach((q, i) => q.rules.forEach((r, j) => { const k = q.id + '_' + r.id; if (keys.has(k)) rp.err('$.quests[' + i + '].rules[' + j + '].id', 'reads the same as another rule, quest and rule together (' + k + ')'); keys.add(k); long('mod:' + mod.id + ':r_' + q.id + '_' + r.id, '$.quests[' + i + '].rules[' + j + '].id'); if (r.when && r.when.type === 'state') st.push({ p: '$.quests[' + i + '].rules[' + j + ']', on: waitsFor(r.if), sets: r.then.filter(f => f.do === 'setFlag').map(f => f.flag), at: 0 }); }));
    const go = a => { a.at = 1; for (const b of st) if (a.sets.some(f => b.on.includes(f))) { if (b.at === 1) { rp.err(b.p, 'state rules that set each other going, round and round'); a.at = 2; return; } if (!b.at) go(b); } a.at = 2; };
    for (const a of st) if (!a.at) go(a);
  }

  // ---- the whole mod
  function validateObject(src) {
    const v2 = isObj(src) && has(src, 'schemaVersion') && src.schemaVersion === 2, rp = new Report(v2 ? V2 : V1), F = rp.F;
    if (!scan(src, rp)) return { ok: false, errors: rp.errors, warnings: rp.warnings, mod: null };
    if (!OBJ(rp, src, '$', ['schemaVersion', 'id', 'version', 'name', 'author', 'description', 'maps', 'enemies', 'items', 'npcs', 'quests'])) return { ok: false, errors: rp.errors, warnings: rp.warnings, mod: null };
    const mod = {};
    if (src.schemaVersion !== 1 && !v2) rp.err('$.schemaVersion', 'unsupported schemaVersion (this game reads versions 1 and 2)');
    mod.schemaVersion = F.v;
    mod.id = ID(rp, src.id, '$.id', MODID_RE);
    mod.version = typeof src.version === 'string' && VER_RE.test(src.version) ? src.version : (rp.err('$.version', 'must look like 1.0.0'), undefined);
    mod.name = T(rp, src.name, '$.name', LIM.name);
    mod.author = T(rp, src.author, '$.author', LIM.author);
    const description = T(rp, src.description, '$.description', LIM.desc, { opt: true }); if (description !== undefined) mod.description = description;
    // first pass: ids of enemies, items, npcs, maps (for cross references)
    const refs = rp.refs;
    const list = (key, max, fn, set, min) => {
      const arr = ARR(rp, src[key], '$.' + key, max, !min); const out = [];
      if (min && !arr.length) rp.err('$.' + key, 'needs at least ' + min);
      arr.forEach((v, i) => { const r = fn(rp, v, '$.' + key + '[' + i + ']'); if (r) { if (r.id) { if (set.has(r.id)) rp.err('$.' + key + '[' + i + '].id', 'duplicate id'); set.add(r.id); } out.push(r); } });
      return out;
    };
    mod.maps = list('maps', LIM.maps, vMap, refs.maps, 1);
    const enemies = list('enemies', LIM.enemies, vEnemy, refs.enemies);
    const items = list('items', LIM.items, vItem, refs.items);
    const npcs = list('npcs', F.LIM.npcs, vNpc, refs.npcs);
    if (enemies.length) mod.enemies = enemies;
    if (items.length) mod.items = items;
    if (npcs.length) mod.npcs = npcs;
    // cross references from maps
    mod.maps.forEach((m, mi) => (m.entities || []).forEach((e, ei) => {
      const p = '$.maps[' + mi + '].entities[' + ei + ']';
      if (e.modEnemy && !refs.enemies.has(e.modEnemy)) rp.err(p + '.modEnemy', 'no such enemy in this mod');
      if (e.modItem && !refs.items.has(e.modItem)) rp.err(p + '.modItem', 'no such item in this mod');
      if (e.npc && !refs.npcs.has(e.npc)) rp.err(p + '.npc', 'no such NPC in this mod');
      if (e.gift && !refs.items.has(e.gift)) rp.err(p + '.gift', 'no such item in this mod');
    }));
    const qs = ARR(rp, src.quests, '$.quests', LIM.quests, true); const quests = []; const qseen = new Set();
    qs.forEach((q, i) => { const r = vQuest(rp, q, '$.quests[' + i + ']'); if (r) { if (r.id) { if (qseen.has(r.id)) rp.err('$.quests[' + i + '].id', 'duplicate id'); qseen.add(r.id); } quests.push(r); } });
    if (new Set([...rp.asks.keys(), ...rp.sets]).size > F.LIM.flags) rp.err('$.quests', 'too many distinct flags (max ' + F.LIM.flags + ')');
    if (quests.length) mod.quests = quests;
    if (v2) vWhole(rp, mod);
    const ok = rp.errors.length === 0;
    return { ok, errors: rp.errors, warnings: rp.warnings, mod: ok ? mod : null, hash: ok ? hashOf(mod) : 0 };
  }
  function validate(input) {
    if (typeof input === 'string') {
      if (input.length > LIM.fileChars) return { ok: false, errors: ['$: file too large (max ' + LIM.fileChars + ' characters)'], warnings: [], mod: null };
      let text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
      let parsed; try { parsed = JSON.parse(text); } catch (e) { return { ok: false, errors: ['$: not valid JSON (' + String(e && e.message).slice(0, 80) + ')'], warnings: [], mod: null }; }
      return validateObject(parsed);
    }
    if (input === null || typeof input !== 'object') return { ok: false, errors: ['$: a mod must be a JSON object'], warnings: [], mod: null };
    return validateObject(input);
  }
  function exportText(mod) { const t = JSON.stringify(mod, null, 2); return t.length > LIM.fileChars ? JSON.stringify(mod) : t; }   // (spread out for reading, unless that would be too large to bring back)
  // 32-bit FNV-1a of the canonical text: a save remembers which build of a mod's maps it was made on
  function hashOf(mod) { const s = JSON.stringify(mod); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }

  // ------------------------------------------------------------------ the local library
  const KEY = 'octave.mods.v1';
  const hcache = new WeakMap();
  const H = mod => { let h = hcache.get(mod); if (h === undefined) { h = hashOf(mod); hcache.set(mod, h); } return h; };
  const lib = { mods: [], temp: null }; // mods: [{ id, on, mod (normalized) }]; temp: the editor's playtest mod
  const fullId = (modId, local) => 'mod:' + modId + ':' + local;
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, mods: lib.mods.map(m => ({ id: m.id, on: m.on, json: JSON.stringify(m.mod) })) })); return true; } catch (e) { return false; }
  }
  // (Phase 227) The library is read the first time anyone asks for it AFTER the pictures are in. It used to be read as this
  // script loaded: Engine.textures was still empty, so every name in every stored pack was unknown, and every pack was dropped
  // at every reload. Waiting keeps the check as strict as an import's; answering "yes" while loading would not have.
  let settled = false;
  function settle() {
    if (settled || typeof G === 'undefined' || G.state === 'loading') return;
    settled = true;
    try { loadLib(); for (const rec of lib.mods) if (rec.on) activate(rec.mod); } catch (e) { console.warn('mods: library load failed', e); }
  }
  function storedChars() { settle(); return lib.mods.reduce((n, m) => n + JSON.stringify(m.mod).length, 0); }
  function loadLib() {
    lib.mods = [];
    try {
      const raw = localStorage.getItem(KEY); if (!raw || raw.length > LIM.storeChars * 1.5) return;
      const o = JSON.parse(raw); if (!o || o.v !== 1 || !Array.isArray(o.mods)) return;
      for (const rec of o.mods.slice(0, LIM.mods)) {
        if (!rec || typeof rec.json !== 'string') continue;
        const r = validate(rec.json); // always re-validated: storage is as untrusted as a download
        if (r.ok && !lib.mods.some(m => m.id === r.mod.id)) lib.mods.push({ id: r.mod.id, on: rec.on === true, mod: r.mod });
        else if (!r.ok) console.warn('mods: dropped a stored mod that no longer validates', r.errors[0]);
      }
    } catch (e) { /* no storage or damaged: start empty */ }
  }
  function install(input, opts) {
    opts = opts || {}; settle();
    const r = validate(input); if (!r.ok) return r; const no = t => ({ ok: false, errors: [t], warnings: [], mod: null });
    if (insideMod(r.mod.id)) return no('You are standing in one of its dungeons. Leave it first, then bring in the new copy.');
    if (JSON.stringify(r.mod).length > LIM.fileChars) return no('$: too large once it is read (max ' + LIM.fileChars + ' characters)');   // as it will be stored, and read back at the next load
    const existing = lib.mods.findIndex(m => m.id === r.mod.id);
    if (existing < 0 && lib.mods.length >= LIM.mods) return { ok: false, errors: ['library full (max ' + LIM.mods + ' mods); remove one first'], warnings: [], mod: null };
    const others = lib.mods.filter(m => m.id !== r.mod.id).reduce((n, m) => n + JSON.stringify(m.mod).length, 0);
    if (others + JSON.stringify(r.mod).length > LIM.storeChars) return { ok: false, errors: ['library storage cap reached (' + LIM.storeChars + ' characters); remove a mod first'], warnings: [], mod: null };
    const wasOn = existing >= 0 ? lib.mods[existing].on : true;
    if (existing >= 0) { deactivate(lib.mods[existing].mod); lib.mods.splice(existing, 1); r.replaced = true; }
    const rec = { id: r.mod.id, on: opts.enabled === undefined ? wasOn : !!opts.enabled, mod: r.mod };
    lib.mods.push(rec); if (rec.on) activate(rec.mod); syncMaps(); giveBack(); r.stored = persist(); tellHost();
    return r;
  }
  function setEnabled(id, on) {
    settle(); const rec = lib.mods.find(m => m.id === id); if (!rec) return false;
    if (!on && insideMod(id)) return false; // leave the dungeon first
    rec.on = !!on; if (on) activate(rec.mod); else deactivate(rec.mod);
    syncMaps(); giveBack(); persist(); tellHost(); return true;
  }
  function remove(id) {
    settle(); const i = lib.mods.findIndex(m => m.id === id); if (i < 0) return false;
    if (insideMod(id)) return false;
    deactivate(lib.mods[i].mod); lib.mods.splice(i, 1); syncMaps(); persist(); tellHost(); return true;
  }
  const activeMods = () => (settle(), lib.mods).filter(m => m.on).map(m => m.mod).concat(lib.temp ? [lib.temp] : []);
  const findActive = id => activeMods().find(m => m.id === id) || null;
  function insideMod(id) { return typeof G !== 'undefined' && typeof G.mapId === 'string' && G.mapId.indexOf('mod:' + id + ':') === 0; }

  // ---- catalog registration: namespaced entries only, built from validated data
  const registered = new Map(); // modId -> { items:[], enemies:[], npcs:[] }
  function activate(mod) {
    if (typeof ENEMIES === 'undefined' || registered.has(mod.id)) return;
    const reg = { items: [], enemies: [], npcs: [], rooms: [] };
    for (const e of (mod.enemies || [])) {
      const base = ENEMIES[e.base]; if (!base) continue;
      const k = fullId(mod.id, e.id);
      const def = Object.assign({}, base, { name: e.name, hp: e.hp, dmg: e.dmg.slice(), speed: e.speed, modded: true, boss: false });
      if (e.reach !== undefined) def.reach = e.reach;
      if (e.scale !== undefined) def.scale = r2((base.scale || 1) * e.scale);
      if (e.xp !== undefined) def.xp = e.xp;
      def.desc = e.desc !== undefined ? e.desc : 'A strange variant of ' + base.name + '.';
      ENEMIES[k] = def; reg.enemies.push(k);
    }
    for (const it of (mod.items || [])) {
      const k = fullId(mod.id, it.id); const o = { name: it.name, sprite: it.sprite, desc: it.desc, modded: true };
      if (it.the !== undefined) o.the = it.the;
      if (it.kind === 'trinket') { o.valuable = true; o.value = it.value; } else if (it.kind === 'tonic') { o.use = 'heal'; o.n = it.n; } else if (it.kind === 'draught') { o.use = 'voice'; o.n = it.n; } else o.key = true;
      ITEMS[k] = o; reg.items.push(k);
    }
    for (const n of (mod.npcs || [])) {
      const k = fullId(mod.id, n.id);
      NPCS[k] = { name: n.name, sprite: n.sprite, portrait: n.portrait, tier: 'low', modded: true, greet: { polite: n.greet, normal: n.greet, blunt: n.greet }, topics: {}, quest: () => talkRules(mod, n.id) };
      if (n.own) NPCS[k].own227 = true;   // he answers for himself alone: no shared subjects, no "Where is", no tones (renderDialogue below)
      reg.npcs.push(k);
    }
    // a lived-in room (js/lived160.js): under the map's own namespaced id, and `own`, so nobody of the game's comes to sit in it
    if (typeof LIVED160 !== 'undefined' && LIVED160.ROOMS) for (const md of mod.maps) if (md.room) { const k = fullId(mod.id, md.id); LIVED160.ROOMS[k] = { kind: md.room.kind, ceil: md.room.ceil, seats: md.room.seats, own: true, blackout: true }; reg.rooms.push(k); }
    registered.set(mod.id, reg);
  }
  function deactivate(mod) {
    const reg = registered.get(mod.id); if (!reg) return;
    for (const k of reg.enemies) delete ENEMIES[k];
    for (const k of reg.items) delete ITEMS[k];
    for (const k of reg.npcs) delete NPCS[k];
    for (const k of reg.rooms) delete LIVED160.ROOMS[k];
    registered.delete(mod.id);
  }

  // ------------------------------------------------------------------ building maps
  const refType = (mod, e) => e.type || fullId(mod.id, e.modEnemy);
  function buildMap(mod, md) {
    const rad = md.startDir * Math.PI / 180;
    let sx = 1, sy = 1;
    md.rows.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) { sx = x; sy = y; } });
    const m = new GameMap(fullId(mod.id, md.id), md.name, md.w, md.h, { floor: md.floor, ceil: md.ceil, fogDist: md.fog, ambient: md.ambient, music: md.music, spawn: { x: sx + 0.5, y: sy + 0.5, dir: rad } });
    md.rows.forEach((r, y) => {
      for (let x = 0; x < md.w; x++) {
        const ch = r[x];
        if (ch >= '1' && ch <= '8') m.set(x, y, WALL(liveHas('tex', md.walls[+ch - 1]) ? md.walls[+ch - 1] : 't_stone'));
        else if (ch === 'D') m.set(x, y, DOOR());
        else if (ch === 'X') m.set(x, y, DOOR({ portal: { modExit: true }, label: 'The way out of the dungeon' }));
      }
    });
    m.modded = mod.id;
    if (mod.schemaVersion === 2) { furnish(mod, md, m); m.baseCount = m.entities.length; return m; }
    for (const e of md.entities) {
      if (e.kind === 'enemy') { const t = refType(mod, e); if (typeof ENEMIES !== 'undefined' && ENEMIES[t]) m.enemy(t, e.x, e.y); }
      else if (e.kind === 'item') { const id = e.item || fullId(mod.id, e.modItem); if (ITEMS[id]) m.item(id, e.x, e.y); }
      else if (e.kind === 'prop') m.deco(e.sprite, e.x, e.y);
      else if (e.kind === 'npc') { const id = fullId(mod.id, e.npc); if (NPCS[id]) m.npc(id, e.x, e.y); }
    }
    m.baseCount = m.entities.length;
    return m;
  }
  // version 2: the same things, and what each carries of its own in `m227`, which is never saved and never taken from a save
  function furnish(mod, md, m) {
    const used = new Set(); for (const q of (mod.quests || [])) for (const u of q.rules) if (u.when.type === 'use') used.add(u.when.thing);
    for (const e of md.entities) {
      let o = null; const own = {};
      if (e.kind === 'enemy') { const t = refType(mod, e); if (typeof ENEMIES === 'undefined' || !ENEMIES[t]) continue; o = m.enemy(t, e.x, e.y); }
      else if (e.kind === 'item') { const id = e.item || fullId(mod.id, e.modItem); if (!ITEMS[id]) continue; o = m.item(id, e.x, e.y); }
      else if (e.kind === 'npc') { const id = fullId(mod.id, e.npc); if (!NPCS[id]) continue; o = m.npc(id, e.x, e.y); }
      else {
        const opts = {}; for (const k of ['label', 'solid', 'scale', 'glow']) put(opts, k, e[k]);
        if (e.look || (e.id && used.has(e.id))) opts.use = 'mod227';   // the loader's word, never the file's
        o = m.deco(e.sprite, e.x, e.y, opts); put(own, 'look', e.look);
        if (!liveHas('spr', e.sprite)) own.none = true;                // kept in its place, unseen, so a save's list still lines up
      }
      for (const k of ['id', 'if', 'round', 'listens', 'gift', 'rest', 'voice', 'face', 'pose', 'does', 'carries']) put(own, k, e[k]); if (e.kind === 'enemy') put(own, 'look', e.look);
      o.m227 = own;
    }
    if (md.danger) m.danger = md.danger;
    if (md.floor2 && liveHas('tex', md.floor2.tex)) {
      m.floorTextures = [md.floor, md.floor2.tex]; m.floorCells = new Uint8Array(md.w * md.h);
      for (const [x0, y0, x1, y1] of md.floor2.rects) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.setFloor(x, y, 1);
    }
    show227(m, mod);
  }
  // what stands here now: everything with an `if` is looked at again on entry and after every flag
  function show227(m, mod) {
    for (const e of (m && m.entities) || []) {
      const o = e.m227; if (!o || e.dead) continue;
      if (o.none) { e.hidden = true; continue; } if (!o.if || o.sat) continue;   // (sat: js/slag228.js has him at his rest)
      const off = !holds(mod, o.if), c = Engine.cam;
      if (!off && e.hidden && e.solid && G.map === m && Math.hypot(e.x - c.x, e.y - c.y) < (e.radius || 0.3) + 0.3) continue;   // not on top of you: it comes when you have stepped away
      e.hidden = off;
    }
  }
  function addModMaps(maps) {
    for (const mod of activeMods()) {
      activate(mod);
      for (const md of mod.maps) {
        const id = fullId(mod.id, md.id);
        if (maps[id]) continue;
        try { maps[id] = buildMap(mod, md); } catch (e) { console.warn('mods: could not build ' + id, e); }
      }
    }
    return maps;
  }
  // keep the live world in step when a mod is toggled, imported or removed
  // a pack's thing in a pocket, the strongbox or the watch's evidence chest goes when the pack does: the game's own panels ask ITEMS for every slot
  // What went is remembered among the pack's own flags, by number, and is given back when the pack is (its flags remember that you had it).
  const KEPT_RE = /^mod:([a-z][a-z0-9_]{2,23}):k_([a-z][a-z0-9_]{0,23})_(\d{1,2})$/;
  function keepIn(flags, slots) {   // slots: of things no pack that is on knows
    for (const s of slots) {
      const q = s && typeof s.id === 'string' && /^mod:([a-z][a-z0-9_]{2,23}):([a-z][a-z0-9_]{0,23})$/.exec(s.id); if (!q || q[1] === '_draft') continue;
      let n = Math.max(1, Math.min(99, s.n | 0)); for (const k of Object.keys(flags)) { const w = KEPT_RE.exec(k); if (w && w[1] === q[1] && w[2] === q[2]) { n = Math.min(99, n + (+w[3])); delete flags[k]; } }
      flags['mod:' + q[1] + ':k_' + q[2] + '_' + n] = true;
    }
  }
  function giveBack() {
    if (typeof G === 'undefined' || !G.player || !G.flags || guest()) return;
    for (const k of Object.keys(G.flags)) { const w = KEPT_RE.exec(k), id = w && fullId(w[1], w[2]); if (!w || G.flags[k] !== true || !has(ITEMS, id)) continue; delete G.flags[k]; if (!(ITEMS[id].key && G.has(id))) G.give(id, ITEMS[id].key ? 1 : +w[3]); }
  }
  function emptyPockets() {
    const p = typeof G !== 'undefined' && G.player; if (!p || typeof ITEMS === 'undefined') return;
    const known = s => !s || typeof s.id !== 'string' || s.id.indexOf('mod:') !== 0 || has(ITEMS, s.id), ev = p.crime && p.crime.evidence;
    for (const o of [p, ev]) if (o) { for (const k of ['inv', 'houseStorage']) if (Array.isArray(o[k])) { if (G.flags) keepIn(G.flags, o[k].filter(s => !known(s))); o[k] = o[k].filter(known); } for (const k in o.armor || {}) if (!known({ id: o.armor[k] })) delete o.armor[k]; }
  }
  function syncMaps() {
    emptyPockets();
    if (typeof G === 'undefined' || !G.maps) return;
    const want = new Set();
    for (const mod of activeMods()) for (const md of mod.maps) want.add(fullId(mod.id, md.id));
    for (const id of Object.keys(G.maps)) if (id.indexOf('mod:') === 0 && !want.has(id) && G.mapId !== id) delete G.maps[id];
    for (const mod of activeMods()) {
      activate(mod);
      for (const md of mod.maps) {
        const id = fullId(mod.id, md.id); const cur = G.maps[id];
        if (cur && G.mapId !== id && cur.modHash !== H(mod)) delete G.maps[id]; // content changed: start clean
        if (!G.maps[id]) { try { G.maps[id] = buildMap(mod, md); G.maps[id].modHash = H(mod); } catch (e) { console.warn('mods: build failed', e); } }
      }
    }
  }

  // ------------------------------------------------------------------ entering and leaving
  function retRead() {
    // validated on every read: the flag lives in a save, so it is untrusted
    const f = typeof G !== 'undefined' && G.flags ? G.flags['mod:ret'] : null;
    let map = 'oakhaven', x = null, y = null, dir = 0;
    if (typeof f === 'string' && f.length < 80) {
      const p = f.split('|');
      if (p.length === 4 && /^[a-z0-9_]{1,30}$/.test(p[0]) && p.slice(1).every(v => isFinite(+v))) { map = p[0]; x = +p[1]; y = +p[2]; dir = +p[3]; }
    }
    const m = G.maps && has(G.maps, map) ? G.maps[map] : null;
    if (!m || map.indexOf('mod:') === 0 || map === 'watchhouse') { map = 'oakhaven'; x = null; }
    const mm = G.maps[map];
    if (x === null || x < 0.5 || y < 0.5 || x > mm.w - 0.5 || y > mm.h - 0.5 || mm.isBlocked(Math.floor(x), Math.floor(y))) return { map, x: mm.spawn.x, y: mm.spawn.y, dir: mm.spawn.dir || 0 };
    return { map, x, y, dir };
  }
  function whyNot(door) {   // door: the game's own way in (js/door228.js), which a hardcore run may use too
    if (typeof G === 'undefined' || !G.player || !G.map) return 'Start or load a game first.';
    if (G.dead || G.state === 'ending') return 'Not now.';
    if (G.player.hardcore && !door) return 'Mod dungeons are not available in hardcore runs.';
    if (G.mapId === 'watchhouse' || (typeof crimeState === 'function' && crimeState().custody)) return 'You cannot go anywhere while in custody.';
    if (G.boreHold > 0 || G.escapeTimer > 0) return 'Not while the town is in danger.';
    return '';
  }
  // the refusals are ours, never the file's
  function shut227(md) {
    if (md.open !== 'reach') return '';
    try { return typeof LIFE155 === 'undefined' || LIFE155.reachTime() ? '' : 'The ground has taken Oakhaven. There is no way down there now.'; } catch (e) { return ''; }
  }
  const vaultDoor = () => (typeof DOOR228 !== 'undefined' ? DOOR228 : null);   // (Phase 228) the shut vault's door in the burying ground: where you come up, and what is said
  function enter(modId, mapLocal, opts) {
    opts = opts || {};
    const mod = findActive(modId); if (!mod) return { ok: false, why: 'That mod is not enabled.' };
    const md = mod.maps.find(m => m.id === mapLocal); if (!md) return { ok: false, why: 'No such dungeon.' };
    const why = whyNot(opts.door) || shut227(md) || apart227(mod); if (why) return { ok: false, why, apart: why === NOTSAME };
    const id = fullId(modId, mapLocal);
    if (G.mapId.indexOf('mod:') === 0) return { ok: false, why: 'Leave this dungeon first.' };
    syncMaps();
    if (opts.fresh || !G.maps[id]) { G.maps[id] = buildMap(mod, md); }
    G.maps[id].modHash = H(mod);
    const c = Engine.cam;
    G.flags['mod:ret'] = (vaultDoor() && vaultDoor().comesUp(id)) || G.mapId + '|' + r2(c.x) + '|' + r2(c.y) + '|' + r2(c.dir);
    G.flags['mod:' + modId + ':h'] = H(mod);
    closeModal(); G.state = 'play'; G.keys = {};
    loadMap(id);
    return { ok: true, id };
  }
  function leave(note) {
    const r = retRead(); const from = G.mapId;
    delete G.flags['mod:ret'];
    G.state = 'play'; closeModal();
    loadMap(r.map, { x: r.x, y: r.y, dir: r.dir });
    G.dragBody = null;
    if (note) msg(note, 'warn', 6000);
    else msg((vaultDoor() && vaultDoor().upWords(from, r)) || 'You climb back out into the light.', 'warn', 4000);
    // a playtest map is throwaway; reopen the editor on the draft
    if (from.indexOf('mod:_draft:') === 0) {
      delete G.maps[from]; delete G.flags['mod:_draft:h']; if (lib.temp) { deactivate(lib.temp); lib.temp = null; emptyPockets(); }
      setTimeout(() => { try { openEditor({ keep: true }); } catch (e) { console.warn('mods: editor reopen failed', e); } }, 60);
    }
    return r;
  }

  // ------------------------------------------------------------------ quest rules at run time
  const flagKey = (modId, name) => 'mod:' + modId + ':f_' + name;
  const onceKey = (modId, qid, rid) => 'mod:' + modId + ':r_' + qid + '_' + rid;
  const flagOn = k => !!(G.flags && G.flags[k] === true);
  function holds(mod, c) {
    if (!c) return true; const on = f => flagOn(flagKey(mod.id, f));
    if (c.flag) return on(c.flag) === (c.is !== false);
    return (c.all || []).every(x => on(x.flag) === (x.is !== false)) && (!c.atLeast || c.atLeast.of.filter(on).length >= c.atLeast.n);
  }
  // "the long key", but "Behram's way-bill" and "Muty's gloves": a name that begins with somebody's own has no article, nor one whose file says so
  const called = it => (it.the === false || (it.the === undefined && /^[A-Z][\w-]*('s|\u2019s|s'|s\u2019) /.test(it.name)) ? it.name : theName(it.name));
  const condOk = (mod, rule) => holds(mod, rule.if);
  const two = mod => mod.schemaVersion === 2;
  // a long line is given the time to read it. A line marked `voice` crosses to a co-op companion by itself, but only its first 200 letters
  function speak(text) { const whole = text.length <= 200 || !SY() || !SY().active() || guest(); msg(text, whole ? 'voice' : 'voice long227', clampN(2500 + text.length * 55, 4000, 16000)); if (!whole) tellGuest(text); }
  const guest = () => { try { return typeof SYNC19 !== 'undefined' && !!SYNC19.isGuest(); } catch (e) { return false; } };   // the rules run on the host's page alone
  function runEffects(mod, rule, said, at) {
    for (const f of rule.then) {
      try {
        if (f.do === 'act') startAct(mod, f, at);
        else if (f.do === 'ask') askNow(mod, f, said, at);
        else if (f.do === 'card') { if (queue(cardPanel(f, f.after ? waitKey(mod, rule) : '')) && f.after) G.flags[waitKey(mod, rule)] = true; }
        else if (f.do === 'take') G.take(fullId(mod.id, f.modItem));
        else if (f.do === 'say' && !said && two(mod)) speak(f.text);
        else if (f.do === 'journal') { if (!G.journal.some(j => j.text === f.text)) journal('side', f.text); }   // written once: a rule that runs again does not write it again
        else if (f.do === 'say') { if (said) said.push(f.text); else msg(f.text, 'voice', 7000); }
        else if (f.do === 'give') { const id = f.item || fullId(mod.id, f.modItem); if (!ITEMS[id]) continue; let got = ''; for (let i = 0; i < f.n; i++) got = f.modItem ? (G.give(id), called(ITEMS[id])) : gainItem(id); msg('You take ' + got + '.', 'good', 3500); Audio_.sfx.pickup(); }
        else if (f.do === 'gold') { G.gold(f.amount); msg('You are given ' + f.amount + ' sovereigns.', 'good', 3500); }
        else if (f.do === 'setFlag') G.flags[flagKey(mod.id, f.flag)] = true;
        else if (f.do === 'spawn') spawnEnemy(mod, f);
      } catch (e) { console.warn('mods: effect failed', e); }
    }
  }
  function spawnEnemy(mod, f) {
    if (G.mapId !== fullId(mod.id, f.map)) return;
    const t = f.type || fullId(mod.id, f.modEnemy); if (typeof ENEMIES === 'undefined' || !ENEMIES[t]) return;
    if (G.ents.filter(e => e.kind === 'enemy' && !e.dead).length >= LIM.enemiesPerMap) return;
    if (G.map.isBlocked(Math.floor(f.x), Math.floor(f.y))) return;
    const e = hydrate({ kind: 'enemy', type: t, x: f.x, y: f.y }); G.ents.push(e);
  }
  // fire the rules of one trigger kind, in the order of the file (a flag one rule sets is seen by the next); `said` collects the
  // lines of a talk, `at` is the thing or person it began with
  function fire(type, test, said, onlyMod, at) {
    if (typeof G === 'undefined' || !G.flags || !G.mapId || guest()) return 0;
    let n = 0;
    for (const mod of activeMods()) {
      if (onlyMod && mod.id !== onlyMod) continue;
      if (G.mapId.indexOf('mod:' + mod.id + ':') !== 0) continue; // a mod's rules only run inside its own dungeons
      for (const q of (mod.quests || [])) for (const rule of q.rules) {
        if (rule.when.type !== type || !test(rule.when)) continue;
        const ok = onceKey(mod.id, q.id, rule.id);
        if (rule.once && flagOn(ok)) continue;
        if (!condOk(mod, rule)) continue;
        if (rule.once) G.flags[ok] = true;
        runEffects(mod, rule, said, at); n++;
      }
      if (n && two(mod)) settled227(mod, said, at);
    }
    if (n) pump();
    return n;
  }
  function talkRules(mod, npcLocal) {
    const said = []; TALK.ask = null;
    fire('talk', w => w.npc === npcLocal, said, mod.id, typeof DLG !== 'undefined' ? DLG.ent : null); TALK.mute = !said.length;
    if (!said.length) return null;
    if (!two(mod)) return { text: said.join(' ') };
    for (const t of said.slice(0, -1)) DLG.log.push({ who: 'them', t });   // each line on its own
    return { text: said[said.length - 1], choices: TALK.ask ? choices(TALK.ask) : null };
  }

  // ------------------------------------------------------------------ version 2: what follows from a flag, acts, questions, cards
  // After any act: what stands here is looked at again, then the rules that wait for a state, and those for a foe's death. At most
  // eight in a row; any left over come with the next look (tick227), so no pack can hold the page.
  function settled227(mod, said, at) {
    if (guest() || G.mapId.indexOf('mod:' + mod.id + ':') !== 0) return;
    show227(G.map, mod);
    for (let n = 0; n < LIM2.chain; n++) {
      let hit = null;
      for (const q of (mod.quests || [])) { for (const u of q.rules) if ((u.when.type === 'state' || (u.when.type === 'slain' && slain(u.when.foe))) && !flagOn(onceKey(mod.id, q.id, u.id)) && condOk(mod, u)) { hit = [q, u]; break; } if (hit) break; }
      if (!hit) return;
      G.flags[onceKey(mod.id, hit[0].id, hit[1].id)] = true; runEffects(mod, hit[1], said, at); show227(G.map, mod);
    }
  }
  function slain(id) { let n = 0; for (const e of G.map.entities) if (e.kind === 'enemy' && e.m227 && e.m227.id === id) { if (!e.dead) return false; n++; } return n > 0; }
  function setFlag(mod, name) { G.flags[flagKey(mod.id, name)] = true; }

  // ---- looking at and using a thing
  function useThing(e) {
    const mod = findActive(G.map.modded); if (!mod || !e.m227 || e.hidden || e.dead || ACT || waiting()) return;
    const n = e.m227.id ? fire('use', w => w.thing === e.m227.id, null, mod.id, e) : 0;
    if (!n && e.m227.look) speak(e.m227.look);
  }

  // A `use` rule may be hung on a person: pressing Use on him runs it, and he does not speak. When none of them holds, he is talked to.
  function usePerson(e) {
    const mod = e && e.kind === 'npc' && e.m227 && !guest() ? here227() : null; if (!mod) return false;
    if (ACT || waiting()) return true;
    const n = String(e.id).split(':')[2]; return fire('use', w => w.npc !== undefined && w.npc === n, null, mod.id, e) > 0;
  }

  // ---- a card or a question waits until nothing else is open. title and text have been through T(): the one tag in them is ours.
  const PANELS = [], queue = p => PANELS.length < 8 && !!PANELS.push(p);   // no pack can stand eight deep in your way
  // A card may have an `after`: some seconds of nothing at all before it comes. It counts only while the game plays, moving does not stop
  // it, and until the card is shut there is no sound (quiet227). A flag of the pack's keeps it, so a save, a door or a death on the way
  // does not lose it: it begins again on coming in (arrive227), and the flag goes when the card is shown.
  const waitKey = (mod, rule) => 'mod:' + mod.id + ':p_' + ((mod.quests || []).find(q => q.rules.includes(rule)) || {}).id + '_' + rule.id;
  const cardPanel = (f, key) => ({ title: f.title, text: f.lines.join('<br><br>'), after: f.after || 0, choices: () => [{ t: 'Go on.' }], shown: () => { if (key) delete G.flags[key]; tellGuest(f.title + '.'); f.lines.forEach(tellGuest); } });
  let hushedCard = false, stillOn = false, stillAir = null, guestStill = false;
  const waiting = () => !!(PANELS[0] && PANELS[0].left > 0);
  function quiet227() {
    if (!here227() || G.dead || G.state === 'title' || G.state === 'dead') return false;
    return guest() ? guestStill : waiting() || (hushedCard && G.state === 'event');
  }
  function keepStill() {   // every frame, in every state: asked for again while it lasts, given back when it is over
    if ((ACT || actHere) && (G.dead || G.state === 'dead' || G.state === 'title' || G.state === 'ending')) dropAct();
    if (hushedCard && G.state !== 'event') hushedCard = false;   // shut: the next card is not that one
    const q = quiet227(); if (!q && !stillOn) return;
    const air = AIR();   // the pack's voices stop with everything else, and take up afterwards where their clock stood
    if (q && airOn && air) { stillAir = { map: G.map, at: air.give ? air.give() : null }; air.leave(); airOn = false; }
    else if (!q && stillAir) { const was = stillAir; stillAir = null; if (!airOn && was.map === G.map && here227()) { enterAir(here227()); if (airOn && was.at && air.take) air.take(was.at); } }
    stillOn = q; if (typeof Audio_ !== 'undefined' && Audio_.still) Audio_.still(q);
  }
  function pump() {
    if (!PANELS.length || G.state !== 'play' || G.dead) return;
    const p = PANELS[0]; if (p.after && p.left === undefined) p.left = p.after; if (p.left > 0) return;
    PANELS.shift(); const list = p.choices(); if (!list.length) return;
    hushedCard = !!p.after; if (p.shown) p.shown(); showEvent(p.title, p.text, list);
  }

  // ---- a question. An option that only speaks leaves the others open; one that sets a flag is an answer and closes it, unless
  // another option of the same question is waiting for that flag. In talk, "Goodbye" is always there; on a thing, "Step back" is.
  const TALK = { ask: null, again: false, mute: false };   // mute: an act begun by a rule that said nothing, so his greeting is not said over it
  const open227 = (q) => q.f.options.filter(o => !q.used.has(o) && holds(q.mod, o.if));
  function askNow(mod, f, said, at) {
    const q = { mod, f, at, used: new Set() };
    if (said) { said.push(f.text); TALK.ask = q; return; }
    queue(askPanel(q, f.text));
  }
  function answer(q, o) {
    q.used.add(o); const said = o.say ? [o.say] : []; TALK.ask = null;
    if (o.flag) { setFlag(q.mod, o.flag); settled227(q.mod, said, q.at); }
    const stays = o.flag ? q.f.options.some(x => x !== o && waitsFor(x.if).includes(o.flag)) : !!o.say;
    return { said, stays: stays && !TALK.ask && !ACT && open227(q).length > 0 };
  }
  function choices(q) {
    return open227(q).map(o => ({ t: o.text, f: () => {
      const a = answer(q, o), next = a.stays ? q : TALK.ask; TALK.ask = null; TALK.mute = !a.said.length;
      if (next) { DLG.choices = choices(next); TALK.again = true; }
      for (const t of a.said.slice(0, -1)) DLG.log.push({ who: 'them', t });
      return a.said[a.said.length - 1] || null;
    } }));
  }
  function askPanel(q, text) {
    return { title: (q.at && (q.at.label || (NPCS[q.at.id] || {}).name)) || G.map.name, text, choices: () => {
      const list = open227(q).map(o => ({ t: o.text, f: () => {
        const a = answer(q, o);
        const next = a.stays ? q : TALK.ask; TALK.ask = null;
        if (next) { const p = askPanel(next, [...a.said, next.f.text].join('<br><br>')), l = p.choices(); if (l.length) { showEvent(p.title, p.text, l); return; } }
        for (const t of a.said) speak(t); pump();
      } }));
      if (list.length && !q.f.options.some(o => !o.say && !o.flag)) list.push({ t: 'Step back.' });
      return list;
    } };
  }

  // ---- an act that takes time: stand still, and at the end one flag is set. It is never saved.
  let ACT = null, look227 = 0;
  function startAct(mod, f, at) { if (!ACT) ACT = { mod, f, at: at || null, t: 0, said: 0, began: false }; }
  function endAct(done) {
    const a = ACT; if (!a) return; ACT = null; bar227(-1);
    if (!done) { if (a.f.broken) speak(a.f.broken); return; }
    setFlag(a.mod, a.f.flag); settled227(a.mod, null, a.at); pump();
  }
  // held: the Proctor's press on your neck, the Legionnaire's hands on you. Neither takes any health, and nobody finishes anything in them.
  function gripped(mate) {
    try { if (typeof PRESS219 !== 'undefined' && (mate ? PRESS219.G2 && PRESS219.G2.by : PRESS219.held())) return true; } catch (e) { /* none */ }
    try { return typeof SEIZE205 !== 'undefined' && !!(mate ? SEIZE205.G2 && SEIZE205.G2.by : SEIZE205.S.by); } catch (e) { return false; }
  }
  function tickAct(dt) {
    const a = ACT; if (!a) return;
    const g = a.guest && SY() ? SY().guestHere() : null, ps = g && typeof PARTNER19 !== 'undefined' && PARTNER19.S ? PARTNER19.S.pp : null; if (a.guest && !g) { ACT = null; bar227(-1); return; }
    const c = g || Engine.cam, hp = g ? (ps ? ps.hp : 0) : G.player.hp;   // the seconds of a companion's act are counted here, from where the companion stands
    if (!a.began) Object.assign(a, { began: true, x: c.x, y: c.y, hp, clock: G.time, dt: 0, map: G.map });
    else if (gripped(a.guest)) { endAct(false); return; }
    // moved, struck, or something was opened over it (the world's clock runs on under a panel; this step does not come)
    else if (a.map !== G.map || G.dead) { ACT = null; bar227(-1); return; }
    else if (Math.hypot(c.x - a.x, c.y - a.y) >= 0.6 || hp < a.hp - 0.9 || (!a.guest && G.time - a.clock > dt * 1.5 + 0.01)) { endAct(false); return; }
    a.hp = hp; a.clock = G.time; a.t += dt;
    // begun with a person: the eye goes gently to his face, unless you turn it yourself
    if (!a.guest && a.at && a.at.kind === 'npc' && !a.turned && !(typeof GFX !== 'undefined' && GFX.reduceMotion)) {
      if (a.dir !== undefined && Math.abs(normAng(c.dir - a.dir)) > 0.002) a.turned = true;
      else { c.dir += normAng(Math.atan2(a.at.y - c.y, a.at.x - c.x) - c.dir) * (1 - Math.exp(-dt * 2.5)); a.dir = c.dir; }
    }
    const L = a.f.lines; while (a.said < L.length && a.t >= a.said * a.f.seconds / L.length) speak(L[a.said++]);
    if (!a.guest) bar227(a.t / a.f.seconds); if (a.t >= a.f.seconds) endAct(true);
  }
  // The hands go down while you do it, and come back: the weapon, the fists, the shield arm. Every picture of them, in both sets of hands,
  // hangs from the head's bob, so they are let down by it for as long as they are being drawn. (By the clock and not by the frame: a slow
  // machine's third of a second is one frame, and the sword stood there half gone. The helm's brim, js/body21.js, is not a hand: it stays.)
  let down227 = 0, downAt = 0, actHere = false;   // actHere: on a companion's page, that the act is its own
  function hands227(draw) {
    const now = performance.now(), dt = Math.min(0.3, (now - downAt) / 1000), mine = (guest() ? actHere : !!ACT && ACT.began && !ACT.guest) || (typeof PROPS227B !== 'undefined' && PROPS227B.holding()); downAt = now;
    down227 = clampN(down227 + (mine ? dt / 0.3 : -dt / 0.35), 0, 1); if (!down227 || G.attack.t > 0) return draw();
    const c = Engine.cam, bob = c.bob, k = down227 * down227 * (3 - 2 * down227); c.bob = (bob || 0) + k * 170; c.down227 = k * 170; try { return draw(); } finally { c.bob = bob; c.down227 = 0; }
  }
  function bar227(k) {
    let b = document.getElementById('mods-act'); if (k < 0) { if (b) b.remove(); return; }
    if (!b) { const host = document.getElementById('game'); if (!host) return; installStyle(); b = el('div', { id: 'mods-act', role: 'progressbar', 'aria-label': 'Hold still', 'aria-valuemin': '0', 'aria-valuemax': '100' }); b.appendChild(el('div')); host.appendChild(b); }
    const v = Math.round(clampN(k, 0, 1) * 100); b.firstChild.style.width = v + '%'; b.setAttribute('aria-valuenow', String(v));
  }

  // ---- once a step while the game plays in one of a version 2 pack's own dungeons
  function here227() { const id = typeof G !== 'undefined' && typeof G.mapId === 'string' && G.mapId.indexOf('mod:') === 0 && G.map ? G.map.modded : ''; const mod = id ? findActive(id) : null; return mod && two(mod) ? mod : null; }
  function tick227(dt, moving, running) {
    const mod = here227(); if (!mod) { if (ACT) { ACT = null; bar227(-1); } return; }
    const air = quiet227() ? null : AIR(), hp = G.player.hp, struck = hp < lastHp - 0.9; lastHp = hp;
    stood = moving ? 0 : stood + dt; { const y = SY(), g = y && !y.isGuest() ? y.guestHere() : null; stoodG = g && g.moving ? 0 : stoodG + dt; }
    if (air) air.tick(dt);
    rounds(dt);
    burdens(mod, dt, !!moving, !!running, struck, air);
    if (ACT) tickAct(dt);
    if ((look227 -= dt) <= 0) { look227 = 0.25; if (guest()) show227(G.map, mod); else settled227(mod, null, null); }
    if (waiting()) PANELS[0].left -= dt;
    pump();
  }
  // the other screen: what stands, and what is heard; who walks and what follows is told to it by the host
  function tickGuest(dt) { const mod = here227(), air = AIR(); if (!mod) return;
    if (G.flags['mod:' + mod.id + ':h'] !== undefined && G.flags['mod:' + mod.id + ':h'] !== H(mod) && !parted) { parted = true; msg(NOTSAME, 'warn', 9000); SY().leave(); return; }   // the host stands in another version of it
    if (air && !quiet227()) air.tick(dt); hands(dt, false); if ((look227 -= dt) <= 0) { look227 = 0.25; show227(G.map, mod); } }
  // nothing of an act or a stillness stays on the screen: the bar goes and the hands come up. On going anywhere, on death and the title, and
  // when the two of you part (the host's page tells a companion of its act only while both are below)
  function dropAct() { ACT = null; actHere = guestStill = false; bar227(-1); }
  function arrive227() {
    PANELS.length = 0; hushedCard = false; dropAct(); look227 = 0; if (lifted) G.noise = Math.max(0, G.noise - lifted); lifted = 0; hunt = 0;   // (what the air added stays behind in it)
    BURDEN.clear(); lastHp = G.player ? G.player.hp : 0;
    const air = AIR(), mod = here227(); if (!mod) { if (airOn && air) air.leave(); airOn = false; return; }
    lateWire(); stillAir = null;
    for (const e of G.map.entities.slice()) if (e.kind === 'npc' && e.m227) settle227(e);
    show227(G.map, mod);
    if (!guest()) for (const q of (mod.quests || [])) for (const u of q.rules) { const f = u.then.find(x => x.after); if (f && flagOn(waitKey(mod, u))) queue(cardPanel(f, waitKey(mod, u))); }   // a card that was still to come
    enterAir(mod);
  }

  function enterAir(mod) {
    const air = AIR(), md = mod.maps.find(m => fullId(mod.id, m.id) === G.mapId);
    if (air && md) { airOn = true; air.enter(G.map, { mod: mod.id, air: md.air || null, swell: md.swell || null, voices: (md.voices || []).concat(G.map.entities.filter(e => e.m227 && e.m227.voice).map(e => Object.assign({}, e.m227.voice, { x: e.x, y: e.y, ent: e }))) }); }
  }

  // ------------------------------------------------------------------ version 2: the air and what you carry in it
  let lastBlow = 0, airOn = false, lifted = 0, hunt = 0, lastHp = 0;
  const AIR = () => (typeof AIR227 !== 'undefined' && AIR227 && typeof AIR227.enter === 'function' ? AIR227 : null);
  const carried = mod => (mod.items || []).filter(i => i.burden && G.has(fullId(mod.id, i.id)));
  // The air and a thing that hums ADD to your noise. The game's own rule settles the rest of it (updateNarrow), so what we added is taken
  // out before and put back after; it comes on at the bar's own pace. The hounds' rule is the game's (over 7), asked here for our part.
  function lift(before, dt, mod) {
    if (before) { G.noise = Math.max(0, G.noise - lifted); return; }
    const air = AIR(), own = G.noise; let want = air && airOn ? air.floor() || 0 : 0; for (const i of carried(mod)) want += i.burden.hum || 0;
    lifted = lifted < want ? Math.min(want, lifted + dt * 3) : Math.max(want, lifted - dt * 3); G.noise = Math.min(10, own + lifted);
    if (G.map.danger > 0 && G.noise > 7 && own <= 7) { hunt += dt * 0.35 * G.map.danger; if (hunt >= 1) { hunt = 0; spawnHound(); } }
  }
  const BURDEN = new Map();   // item id -> { ran, rest, stood }
  function burdens(mod, dt, moving, running, struck, air) {
    const hit = air && airOn && air.knocked ? air.knocked() : null, c = Engine.cam, at = G.attack && G.attack.t > 0 ? G.attack.t : 0, swung = at > lastBlow; lastBlow = at;
    for (const it of carried(mod)) {
      const b = it.burden, st = BURDEN.get(it.id) || { ran: 0, rest: 0 }; BURDEN.set(it.id, st); st.rest -= dt; st.ran = running && moving ? st.ran + dt : 0;
      const near = hit && b.knock && Math.hypot(hit.x - c.x, hit.y - c.y) <= b.knock;
      if ((b.run && st.ran > 0.35) || (b.struck && struck) || (b.blow && swung) || (near && moving)) ring(mod, b, st);
      else if (near && b.still && hit.n !== 2 && st.rest <= 0 && !flagOn(flagKey(mod.id, b.still.flag))) { speak(b.still.says); setFlag(mod, b.still.flag); settled227(mod, null, null); }
    }
  }
  function ring(mod, b, st) {
    if (st.rest > 0) return; st.rest = 3; const c = Engine.cam;
    rung = (rung + 1) % 1e6; Audio_.sfx.song(1318.5, 0.8); if (b.noise) addNoise(b.noise); if (b.says) speak(b.says);
    // whoever hears it and has not seen you comes to where it was
    for (const e of G.ents) if (e.kind === 'enemy' && !e.dead && !e.hidden && !e.passive && (e.state === 'idle' || e.state === 'investigate') && Math.hypot(e.x - c.x, e.y - c.y) < 14) { e.investigation = { x: c.x, y: c.y, left: 9 }; e.state = 'investigate'; }
    if (b.flag && !flagOn(flagKey(mod.id, b.flag))) { setFlag(mod, b.flag); settled227(mod, null, null); }
  }
  // his gift: the thing changes hands once, and the pack's `pickup` rules run as if you had found it. For the foe's own fight to call.
  const giftKey = (mod, e) => 'mod:' + mod.id + ':g_' + (e.m227.id || '') + '_' + e.m227.gift;   // (kept by the host's page alone)
  // whether it has changed hands already: here, or in an earlier copy of the pack, where the same thing was found and the same rule has run
  function given(e) {
    const mod = here227(), g = mod && e && e.m227 && e.m227.gift; if (!g) return false;
    return flagOn(giftKey(mod, e)) || G.has(fullId(mod.id, g)) || (mod.quests || []).some(q => q.rules.some(u => u.once && u.when.type === 'pickup' && u.when.modItem === g && flagOn(onceKey(mod.id, q.id, u.id))));
  }
  function gift(e) {
    const mod = here227(); if (!mod || guest() || !e || !e.m227 || e.dead || !e.m227.gift || given(e)) return false;
    const id = fullId(mod.id, e.m227.gift); if (!ITEMS[id]) return false;
    G.flags[giftKey(mod, e)] = true; G.give(id); msg('You take ' + called(ITEMS[id]) + '.', 'good', 3500); Audio_.sfx.pickup(); fire('pickup', w => w.modItem === e.m227.gift, null, mod.id, e); return true;
  }
  function dropGift(mod, e) {   // killed with it in his hand: it falls where he stood, so the place can always be finished.
    // It has not changed hands until somebody picks it up (pickUp, below): a map made again has him standing there with it, and nothing on the floor
    if (!e.m227.gift || given(e)) return; const id = fullId(mod.id, e.m227.gift); if (!ITEMS[id]) return;
    G.ents.push(hydrate({ kind: 'item', item: id, x: e.x, y: e.y, sprite: ITEMS[id].sprite, scale: 0.35, solid: false }));
  }

  // ------------------------------------------------------------------ co-op (js/sync19.js, through what it offers): both need the same
  // file. The guest tells the host its packs and their hashes; the rules run on the host's page; flags cross by themselves.
  const SY = () => (typeof SYNC19 !== 'undefined' && SYNC19 && SYNC19.active ? SYNC19 : null);
  const NOTSAME = 'Your companion does not have this dungeon, or has another version of it. Both of you need the same file.';
  let theirs = null, rung = 0, heardRing = -1, parted = false;   // theirs: Map of the guest's packs, or null until it has said
  function apart227(mod) { const y = SY(); return y && !y.isGuest() && y.active() && (!theirs || theirs.get(mod.id) !== H(mod)) ? NOTSAME : ''; }
  function tellHost() { const y = SY(); if (y && y.isGuest()) y.sendAction({ a: 'p.m227', v: activeMods().map(m => m.id + ':' + H(m).toString(36)).join(' ') }); }
  function theirMods(v) {
    const out = new Map(); if (typeof v !== 'string' || v.length > 480) return out;
    for (const w of v.split(' ').slice(0, LIM.mods)) { const q = /^([a-z][a-z0-9_]{2,23}):([0-9a-z]{1,7})$/.exec(w); if (q) out.set(q[1], parseInt(q[2], 36)); } return out;
  }
  // a line for the companion's strip holds 200 letters: a longer one goes in two, broken at the end of a sentence
  function halves(t) { if (t.length <= 200) return [t]; let i = t.lastIndexOf('. ', 198); if (i < 60) i = t.lastIndexOf(' ', 198); if (i < 1) i = 198; return [t.slice(0, i + 1), ...halves(t.slice(i + 1).trim())]; }
  const tellGuest = t => { const y = SY(); if (y && !y.isGuest() && y.active()) for (const h of halves(t)) y.tellGuest(h, 'voice'); };
  function guestUses(a) {
    if (!a || typeof a !== 'object' || guest()) return;
    if (a.a === 'p.m227') { theirs = theirMods(a.v); return; }
    const e = a.a === 'use' ? a.ent : null, him = e && e.kind === 'npc' && e.m227 ? String(e.id).split(':')[2] : '', mod = e && e.m227 && (him || e.use === 'mod227') ? here227() : null, on = w => (him ? w.npc === him : !!e.m227.id && w.thing === e.m227.id); if (!mod || G.state === 'dead' || ACT || waiting()) return;
    if ((mod.quests || []).some(q => q.rules.some(u => u.when.type === 'use' && on(u.when) && !(u.once && flagOn(onceKey(mod.id, q.id, u.id))) && condOk(mod, u) && u.then.some(f => f.do === 'ask')))) { tellGuest('That is for your companion to answer.'); return; }
    const n = him || e.m227.id ? fire('use', on, null, mod.id, e) : 0; if (ACT && !ACT.began) ACT.guest = true;
    if (!n && e.m227.look) tellGuest(e.m227.look);
  }
  function wireCoop() {
    const y = SY(); if (!y || !y.extend) return;
    y.onGuestAction(guestUses);
    y.on('join', i => { if (i && i.side === 'guest') { heardRing = -1; parted = false; guestStill = false; actHere = false; tellHost(); } }); y.on('leave', () => { theirs = null; if (actHere || guestStill || (ACT && ACT.guest)) dropAct(); });
    y.extend('m227', {
      host: () => { if (!here227()) return undefined; const air = AIR(), o = { r: rung }; if (ACT) { o.k = Math.round(ACT.t / ACT.f.seconds * 100); if (ACT.guest) o.g = 1; } if (quiet227()) o.q = 1; if (airOn && air && air.give) o.air = air.give(); return o; },
      guest: d => {   // numbers only, and each looked at
        if (!d || typeof d !== 'object' || !here227()) return; const air = AIR();
        actHere = d.g === 1 && Number.isInteger(d.k) && d.k >= 0 && d.k <= 100; bar227(actHere ? d.k / 100 : -1); guestStill = d.q === 1; if (airOn && air && air.take) air.take(d.air);
        if (Number.isInteger(d.r)) { if (heardRing >= 0 && d.r !== heardRing) Audio_.sfx.song(1318.5, 0.8); heardRing = d.r; }
      },
    });
  }

  // ------------------------------------------------------------------ version 2: people who live there, and foes on a round
  const seat = (name, lean) => (typeof LIVED160 !== 'undefined' && LIVED160.seatedSprite ? LIVED160.seatedSprite(name, lean) : name);
  function settle227(e) {   // as he is when you come in
    const o = e.m227, n = NPCS[e.id]; if (!n) return; o.look = liveHas('spr', n.sprite) ? n.sprite : 'townsman';
    e.sprite = o.pose === 'sit' ? seat(o.look, false) : o.look; if (o.face !== undefined) e.facing = o.face * Math.PI / 180;
    if (o.carries === 'bread' && !guest() && liveHas('spr', 'p9p_bread') && !G.map.entities.includes(o.loaf)) { o.loaf = { kind: 'deco', sprite: 'p9p_bread', x: e.x, y: e.y, scale: 0.11, yOff: -0.52, solid: false, nopick: true, transient: true, hidden: true }; G.map.entities.push(o.loaf); }
  }
  // straight on where the way is clear, round the corner where it is not; false when there
  function walkTo(e, o, x, y, step) {
    const d = Math.hypot(x - e.x, y - e.y); if (d < 0.12) { o.way = null; return false; }
    if (!o.way || o.wayTo !== x + ',' + y) { o.wayTo = x + ',' + y; o.stuck = 0; o.way = path227(e.x, e.y, x, y); }
    while (o.way.length > 1 && Math.hypot(o.way[0][0] - e.x, o.way[0][1] - e.y) < 0.2) o.way.shift();
    const [tx, ty] = o.way[0] || [x, y], q = Math.hypot(tx - e.x, ty - e.y) || 1, st = Math.min(step, q), a = Math.atan2(ty - e.y, tx - e.x), x0 = e.x, y0 = e.y;
    e.facing = a; if (e.kind === 'enemy') e.gaze = a;
    moveWithSlide(e, Math.cos(a) * st, Math.sin(a) * st, e);
    if (Math.hypot(e.x - x0, e.y - y0) < st * 0.3) { if (++o.stuck > 90) { o.stuck = 0; o.way = null; } } else o.stuck = 0;
    return true;
  }
  // cell to cell, over the walls and doors of the map and the things that stand on it
  function path227(ax, ay, bx, by) {
    const m = G.map, W = m.w, shut = new Uint8Array(W * m.h), at = (x, y) => Math.floor(y) * W + Math.floor(x), s = at(ax, ay), t = at(bx, by);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < W; x++) if (m.get(x, y)) shut[y * W + x] = 1;
    for (const e of m.entities) if (e.kind === 'deco' && e.solid && !e.hidden && !e.dead) shut[at(e.x, e.y)] = 1; shut[t] = 0;
    const from = new Int32Array(W * m.h).fill(-1), q = [s]; from[s] = s;
    for (let k = 0; k < q.length && from[t] < 0; k++) for (const d of [1, -1, W, -W]) { const n = q[k] + d; if (n >= 0 && n < from.length && from[n] < 0 && !shut[n]) { from[n] = q[k]; q.push(n); } }
    if (from[t] < 0) return [[bx, by]];
    const out = [[bx, by]]; for (let c = from[t]; c !== s && t !== s; c = from[c]) out.unshift([c % W + 0.5, Math.floor(c / W) + 0.5]); return out;
  }
  function onRound(e, o, dt, speed) {   // true while walking
    const R = o.round; if (o.leg === undefined) { let best = 1e9; R.forEach((p, i) => { const d = Math.hypot(p[0] - e.x, p[1] - e.y); if (d < best) { best = d; o.leg = i; } }); o.wait = R[o.leg][2]; o.far = R.reduce((b, p, i) => (Math.hypot(p[0] - R[0][0], p[1] - R[0][1]) > Math.hypot(R[b][0] - R[0][0], R[b][1] - R[0][1]) ? i : b), 0); }
    if (walkTo(e, o, R[o.leg][0], R[o.leg][1], speed * dt)) { o.wait = R[o.leg][2]; return true; }
    if ((o.wait -= dt) <= 0) { o.leg = (o.leg + 1) % R.length; o.wait = R[o.leg][2]; }
    return false;
  }
  function hands(dt, breath) {   // who sits and rubs a man's hands, or tears bread: the seated picture's own two frames
    for (const e of G.map.entities) {
      const o = e.m227; if (!o || e.kind !== 'npc' || e.hidden) continue;
      if (o.pose === 'sit' && o.does && o.does !== 'none') { o.t = (o.t || 0) + dt; const per = o.does === 'rub' ? 0.9 : 3.2, lean = !(typeof GFX !== 'undefined' && GFX.reduceMotion) && !breath && o.t % per > per * (o.does === 'rub' ? 0.5 : 0.8); const s = seat(o.look, lean); if (e.sprite !== s) e.sprite = s; }
    }
  }
  function rounds(dt) {
    const air = AIR(), clock = air && airOn && air.give ? (air.give() || {}).clock : 0, beat = airOn && G.map.entities.length && (findMd() || {}).beat227;
    const breath = beat && clock > 1 && clock % 4 < 0.9;   // the hammer falls, and whoever is walking stops for a breath
    hands(dt, breath);
    for (const e of G.map.entities) {
      const o = e.m227; if (!o || e.kind !== 'npc') continue;
      if (e.hidden) { if (o.loaf) o.loaf.hidden = true; continue; }
      if (!o.round) continue;
      const going = breath || onRound(e, o, dt, 0.8); if (!going && o.face !== undefined && o.leg === 0) e.facing = o.face * Math.PI / 180;
      if (o.loaf) { const with_ = going && o.leg > 0 && o.leg <= o.far; o.loaf.hidden = !with_; o.loaf.x = e.x + Math.cos(e.facing || 0) * 0.12; o.loaf.y = e.y + Math.sin(e.facing || 0) * 0.12; }
    }
  }
  const findMd = () => { const mod = here227(), md = mod && mod.maps.find(m => fullId(mod.id, m.id) === G.mapId); return md ? { beat227: (md.voices || []).some(v => v.kind === 'beat') || md.entities.some(e => e.voice && e.voice.kind === 'beat') } : null; };
  // One who goes by ear (`listens`): from where he walks he never sees you. He hears you, as far as the game's own rule carries your noise,
  // and whoever has stood quite still for a second he does not hear at all, unless he is close enough to touch. The same for your companion.
  let stood = 0, stoodG = 0;   // seconds each of you has stood
  function byEar(e) {
    const c = Engine.cam, y = SY(), g = y && !y.isGuest() ? y.guestHere() : null, far = 1.5 + G.noise * 0.8, hears = (x, z, s) => { const d = Math.hypot(e.x - x, e.y - z); return d < 0.9 || (s <= 1 && d < far); };
    const you = hears(c.x, c.y, stood) && !(typeof disguiseProtects === 'function' && disguiseProtects(e)), them = !!g && hears(g.x, g.y, stoodG); if (!you && !them) return;
    e.state = 'chase'; e.alertT = 8; if (them && !you) { e.p19t = 'guest'; e.p19r = 3; } if (e.def) Audio_.sfx.enemy(e.def, 'alert');
  }
  // an idle foe with a round: his senses are the game's own and come first; only the aimless wandering is taken from him
  function foeRound(e, dt, base) {
    const o = e.m227; e.wanderT = 1; if (o.listens && !(e.stun > 0)) byEar(e); else base(); if (e.state !== 'idle' || e.dead || e.hidden || e.stun > 0) { o.way = null; o.leg = undefined; return; }
    e.homeX = e.x; e.homeY = e.y; const air = AIR(); if (air && airOn && air.holds && air.holds(e)) return;
    onRound(e, o, dt, e.def.speed * 0.33);
  }
  // what is made after this file has loaded: a `silence` voice hushes feet, as a Hushwarden's bell does
  let wiredLate = false;
  function lateWire() {
    if (wiredLate) return; wiredLate = true; const hush = (x, y) => { const a = AIR(); return quiet227() || !!(airOn && a && a.hushed && a.hushed(x, y)); };
    if (typeof QUIET224 !== 'undefined' && QUIET224 && QUIET224.hushed) { const _h = QUIET224.hushed; QUIET224.hushed = function (x, y) { return _h.apply(this, arguments) || hush(x, y); }; }
    if (typeof Audio_ !== 'undefined' && Audio_.setScene) { const _sc = Audio_.setScene; Audio_.setScene = function (k) { if (k === 'title' && airOn) { airOn = false; const a = AIR(); if (a) a.leave(); } return _sc.apply(this, arguments); }; }   // the title is no dungeon
    if (typeof Audio_ !== 'undefined' && Audio_.sfx && Audio_.sfx.step) { const _s = Audio_.sfx.step, w = function () { if (hush(Engine.cam.x, Engine.cam.y)) return undefined; return _s.apply(this, arguments); };
      for (const h of ['_orig', '_test', '_p13h', '_p16d']) if (h in _s) Object.defineProperty(w, h, { configurable: true, enumerable: true, get: () => _s[h], set: (v) => { _s[h] = v; } });   // the inner wrappers' hooks handed on, as js/office221.js does
      Audio_.sfx.step = w;
    }
    if (typeof drawHUD === 'function') { const _dh = drawHUD; drawHUD = function () { return hands227(() => _dh.apply(this, arguments)); }; }   // outside every other, so that all of them hang from it
  }
  const inside = new Set();
  function checkEnter() {
    if (typeof G === 'undefined' || !G.mapId || G.mapId.indexOf('mod:') !== 0 || !G.flags) { inside.clear(); return; }
    const c = Engine.cam;
    for (const mod of activeMods()) {
      if (G.mapId.indexOf('mod:' + mod.id + ':') !== 0) continue;
      for (const q of (mod.quests || [])) for (const rule of q.rules) {
        if (rule.when.type !== 'enter' || G.mapId !== fullId(mod.id, rule.when.map)) continue;
        const key = mod.id + '/' + q.id + '/' + rule.id, dx = c.x - rule.when.x, dy = c.y - rule.when.y;
        if (dx * dx + dy * dy > rule.when.r * rule.when.r) { inside.delete(key); continue; }
        if (inside.has(key)) continue; inside.add(key);
        fire('enter', w => w === rule.when, null, mod.id);
      }
    }
  }

  // ------------------------------------------------------------------ wiring (wrappers; game.js is untouched)
  let _baseBuild = null;
  function wire() {
    if (typeof buildAllMaps === 'function') {
      _baseBuild = buildAllMaps;
      buildAllMaps = function () {
        const maps = _baseBuild.apply(this, arguments);
        try { addModMaps(maps); for (const mod of activeMods()) for (const md of mod.maps) { const m = maps[fullId(mod.id, md.id)]; if (m) m.modHash = H(mod); } } catch (e) { console.warn('mods: could not add mod maps', e); }
        return maps;
      };
    }
    if (typeof transfer === 'function') {
      const _transfer = transfer;
      transfer = function (portal) { if (portal && portal.modExit) { leave(); return; } return _transfer.apply(this, arguments); };
    }
    if (typeof checkTriggers === 'function') {
      const _ct = checkTriggers;
      checkTriggers = function () { const r = _ct.apply(this, arguments); try { checkEnter(); } catch (e) { console.warn('mods: enter check failed', e); } return r; };
    }
    try { wireCoop(); } catch (e) { console.warn('mods: co-op wiring failed', e); }
    if (typeof wallLabel === 'function') { const _wl = wallLabel; wallLabel = function (cell) { const mod = cell && !cell.door ? here227() : null, md = mod && mod.maps.find(m => fullId(mod.id, m.id) === G.mapId), w = md && md.wallWords ? md.wallWords.find(x => x.wall === cell.tex) : null; return w ? w.text : _wl.apply(this, arguments); }; }
    if (typeof talk === 'function') { const _tk = talk; talk = function (e) { let own = false; try { own = usePerson(e); } catch (err) { console.warn('mods: use of a person failed', err); } return own ? undefined : _tk.apply(this, arguments); }; }
    if (typeof askTopic === 'function') { const _at = askTopic; askTopic = function () { if (DLG.npc && DLG.npc.own227) return undefined; return _at.apply(this, arguments); }; }
    if (typeof useDeco === 'function') { const _use = useDeco; useDeco = function (e) { if (e && e.use === 'mod227') { useThing(e); return undefined; } return _use.apply(this, arguments); }; }
    if (typeof killEnemy === 'function') { const _kill = killEnemy; killEnemy = function (e) { const r = _kill.apply(this, arguments); try { const mod = e && e.m227 && !guest() ? here227() : null; if (mod) { dropGift(mod, e); settled227(mod, null, e); pump(); } } catch (err) { console.warn('mods: slain rules failed', err); } return r; }; }
    if (typeof updateNarrow === 'function') { const _un = updateNarrow; updateNarrow = function (dt, moving, running) {
        const mod = here227(); if (!mod) return _un.apply(this, arguments);
        lift(true); const r = _un.apply(this, arguments); lift(false, dt, mod);
        try { tick227(dt, moving, running); } catch (e) { console.warn('mods: tick failed', e); } return r;
      };
    }
    if (typeof update === 'function') { const _up = update; update = function (dt) { const r = _up.apply(this, arguments); if (guest()) try { tickGuest(dt); } catch (e) { console.warn('mods: guest tick failed', e); } keepStill(); goDown(); return r; }; }
    if (typeof enemyUpdate === 'function') { const _eu = enemyUpdate; enemyUpdate = function (e, dt) { if (e.m227 && e.m227.round && e.state === 'idle' && !e.dead && !e.hidden) { foeRound(e, dt, () => _eu.apply(this, arguments)); return undefined; } return _eu.apply(this, arguments); }; }
    if (typeof loadMap === 'function') { const _lm = loadMap; loadMap = function () { const r = _lm.apply(this, arguments); try { arrive227(); } catch (e) { console.warn('mods: arrival failed', e); } return r; }; }
    if (typeof renderDialogue === 'function') {
      const _rd = renderDialogue;
      renderDialogue = function (mode) {
        const again = TALK.again; TALK.again = false;
        const r = _rd.call(this, again && mode === undefined ? 'choice' : mode);
        if (DLG.npc && DLG.npc.own227) { const d = document.querySelector('#modal-panel .dlg'); if (d) { installStyle(); d.classList.add('own227'); } }
        if (ACT && !ACT.began && G.state === 'dialogue') { const l = DLG.log[DLG.log.length - 1]; closeModal(); G.state = 'play'; if (l && l.who === 'them' && !TALK.mute) speak(l.t); }   // an act begun in talk: the talk makes room for it
        return r;
      };
    }
    if (typeof pickUp === 'function') {
      const _pick = pickUp;
      pickUp = function (e) {
        const was = !!(e && e.dead), it = e && e.m227 && !e.dead && !e.hidden && ITEMS[e.item];
        if (e && !was && typeof e.item === 'string' && e.item.indexOf('mod:') === 0 && here227()) { const mod = here227(); for (const q of G.map.entities) if (q.kind === 'enemy' && q.dead && q.m227 && q.m227.gift && fullId(mod.id, q.m227.gift) === e.item) G.flags[giftKey(mod, q)] = true; }   // what a dead hand let fall
        let r; if (it && it.modded && here227()) { e.hidden = e.dead = true; Audio_.sfx.pickup(); G.give(e.item); msg('You take ' + called(it) + '.', 'good', 3500); } else r = _pick.apply(this, arguments);
        try { if (e && !was && e.dead && typeof e.item === 'string') fire('pickup', w => (w.item || fullId(G.map.modded || '', w.modItem || '')) === e.item); } catch (err) { console.warn('mods: pickup rules failed', err); }
        return r;
      };
    }
    if (typeof restoreGame === 'function') {
      const _restore = restoreGame;
      restoreGame = function (d) {
        let note = ''; settle();
        try { note = sanitizeSave(d); } catch (e) { console.warn('mods: save check failed', e); }
        const r = _restore.apply(this, arguments); try { giveBack(); } catch (e) { console.warn('mods: giving back failed', e); }
        if (note) { try { msg(note, 'warn', 8000); } catch (e) { /* cue only */ } }
        return r;
      };
    }
    if (typeof EXTRAS17 !== 'undefined' && EXTRAS17.addRow) EXTRAS17.addRow(() => {   // the way in from the title
      const c = el('div', { class: 'x17-card', id: 'x17-dungeons' }), b = el('button', { class: 'dfbtn small', id: 'x17-mods', type: 'button' }, 'Dungeons under the cities'); installStyle(); b.onclick = () => renderModsPanel();
      c.appendChild(el('h3', null, 'Dungeons under the cities')); c.appendChild(el('p', null, 'Five places under Oakhaven, Cinderhold and the Bazaar. They need no finished game, and spoil nothing.')); const q = el('div', { class: 'btns' }); q.appendChild(b); c.appendChild(q); return c;
    });
    if (typeof renderMenu === 'function') {
      const _menu = renderMenu;
      renderMenu = function () {
        const r = _menu.apply(this, arguments);
        try {
          const list = document.querySelector('#modal-panel .menu-list');
          if (list && !document.getElementById('mn-mods')) {
            const b = document.createElement('button'); b.className = 'dfbtn'; b.id = 'mn-mods'; b.type = 'button'; b.textContent = 'Dungeons under the cities';
            b.onclick = () => renderModsPanel();
            // share the How to play row instead of adding one: the Options panel is tight (hardcore.test.js checks it fits)
            const help = document.getElementById('mn-help');
            if (help && help.parentNode === list) {
              const pair = document.createElement('div'); pair.style.cssText = 'display:flex;gap:1cqw;margin-bottom:.6cqh';
              list.insertBefore(pair, help); pair.appendChild(help); pair.appendChild(b);
              for (const [x, w] of [[help, '0 1 34%'], [b, '1 1 0']]) x.style.cssText = 'flex:' + w + ';min-width:0;margin-bottom:0;white-space:nowrap';
            } else list.insertBefore(b, document.getElementById('mn-title') || null);
          }
        } catch (e) { console.warn('mods: menu row failed', e); }
        return r;
      };
    }
  }

  // A save is untrusted. Mod sections of it are kept only when they still match an enabled, unchanged mod.
  function sanitizeSave(d) {
    if (!d || typeof d !== 'object' || typeof d.mapId !== 'string') return '';
    const flags = d.flags && typeof d.flags === 'object' && !Array.isArray(d.flags) ? d.flags : null;
    if (flags) for (const k of Object.keys(flags)) {
      if (k.indexOf('mod:') !== 0) continue;
      const v = flags[k];
      if (k === 'mod:ret') { if (typeof v !== 'string' || v.length > 80) delete flags[k]; } else if (/^mod:[a-z0-9_]+:h$/.test(k)) { if (!(typeof v === 'number' && isFinite(v))) delete flags[k]; } else if (v !== true) delete flags[k];
    }
    // the game's own reading of a save drops what it does not know: what a pack that is away has in it is remembered first
    if (flags && d.player && typeof d.player === 'object') for (const k of ['inv', 'houseStorage']) if (Array.isArray(d.player[k])) keepIn(flags, d.player[k].filter(s => s && typeof s.id === 'string' && s.id.indexOf('mod:') === 0 && !has(ITEMS, s.id)));
    const usable = id => {
      const p = /^mod:([a-z][a-z0-9_]{2,23}):([a-z][a-z0-9_]{0,23})$/.exec(id); if (!p) return false;
      const mod = findActive(p[1]); if (!mod || !mod.maps.some(m => m.id === p[2])) return false;
      return !!flags && flags['mod:' + p[1] + ':h'] === H(mod);
    };
    if (d.maps && typeof d.maps === 'object') for (const id of Object.keys(d.maps)) if (id.indexOf('mod:') === 0 && !usable(id)) delete d.maps[id];
    if (d.mapId.indexOf('mod:') === 0 && usable(d.mapId)) {
      // a usable dungeon: a camera from a save is untrusted, so it must stand on an open cell of that dungeon
      const p = d.mapId.split(':'), md = findActive(p[1]).maps.find(m => m.id === p[2]), c = d.cam;
      const ch = c && isFinite(c.x) && isFinite(c.y) && c.x >= 0.5 && c.y >= 0.5 && c.x < md.w - 0.5 && c.y < md.h - 0.5 ? md.rows[Math.floor(c.y)][Math.floor(c.x)] : '#';
      if (ch !== '.' && ch !== 'S' && ch !== 'D') {
        let sx = 1, sy = 1; md.rows.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) { sx = x; sy = y; } });
        d.cam = { x: sx + 0.5, y: sy + 0.5, dir: md.startDir * Math.PI / 180 };
      }
    }
    if (d.mapId.indexOf('mod:') === 0 && !usable(d.mapId)) {
      let map = 'oakhaven', x = null, y = null, dir = 0;
      const f = flags && flags['mod:ret'];
      if (typeof f === 'string') { const p = f.split('|'); if (p.length === 4 && /^[a-z0-9_]{1,30}$/.test(p[0]) && p.slice(1).every(v => isFinite(+v))) { map = p[0]; x = +p[1]; y = +p[2]; dir = +p[3]; } }
      const probe = (_baseBuild || buildAllMaps)();
      if (map.indexOf('mod:') === 0 || !has(probe, map) || map === 'watchhouse') { map = 'oakhaven'; x = null; }
      const mm = probe[map];
      if (x === null || x < 0.5 || y < 0.5 || x > mm.w - 0.5 || y > mm.h - 0.5 || mm.isBlocked(Math.floor(x), Math.floor(y))) { x = mm.spawn.x; y = mm.spawn.y; dir = mm.spawn.dir || 0; }
      d.mapId = map; d.cam = { x, y, dir };
      if (flags) delete flags['mod:ret'];
      return 'The dungeon you were in is not installed or has changed, so you wake at its entrance.';
    }
    return '';
  }

  // ------------------------------------------------------------------ UI helpers
  function el(tag, props, text) {
    const e = document.createElement(tag);
    if (props) for (const k of Object.keys(props)) { if (k === 'class') e.className = props[k]; else if (k === 'style') e.style.cssText = props[k]; else e.setAttribute(k, props[k]); }
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function installStyle() {
    if (document.getElementById('mods-style')) return;
    const s = document.createElement('style'); s.id = 'mods-style';
    s.textContent = `
#modal-panel:has(.mods-panel) { width: 84cqw; max-height: 94cqh; }
#modal-panel:has(.mods-editor) { width: 96cqw; max-height: 97cqh; padding: 1cqh 1.4cqw; overflow-y: auto; }
.mods-panel { display: flex; flex-direction: column; gap: .8cqh; }
.mods-panel h3, .mods-editor h3 { font-family: var(--font-display); color: var(--gold); font-size: 1.9cqw; margin: .4cqh 0 .2cqh; letter-spacing: .06em; }
.mods-row { display: flex; flex-wrap: wrap; align-items: center; gap: .6cqw; padding: .5cqh .8cqw; border: 1px solid var(--edge-d); background: rgba(0,0,0,.25); }
.mods-row .grow { flex: 1 1 14cqw; min-width: 0; font-size: 1.7cqw; overflow-wrap: anywhere; }
.mods-row .grow small { display: block; opacity: .75; font-size: 1.4cqw; }
.mods-panel .dfbtn.small, .mods-editor .dfbtn.small { font-size: 1.5cqw; padding: .3cqh 1cqw; }
.mods-panel textarea, .mods-editor textarea { width: 100%; box-sizing: border-box; height: 9cqh; font: 1.4cqw var(--font-body); background: #120d09; color: #e8d9b4; border: 1px solid var(--edge-d); resize: vertical; }
.mods-city { display: flex; flex-direction: column; gap: .3cqh; } .mods-row.head { background: none; border-color: transparent; padding-bottom: 0; } .mods-row.head b { font-family: var(--font-sc), serif; color: var(--gold); font-weight: 400; font-size: 1.8cqw; }
.mods-panel.touch .dfbtn, .mods-panel.touch input[type=file], #x17-mods { min-height: 44px; min-width: 64px; } .mods-panel.touch .dfbtn, .mods-panel.touch .dfbtn.small { font-size: max(1.7cqw, 14px); }
.mods-panel.touch .mods-row .grow { font-size: max(1.8cqw, 14px); } .mods-panel.touch .mods-row .grow small, .mods-panel.touch .mods-msg { font-size: max(1.5cqw, 12px); }
.mods-msg { font-size: 1.5cqw; margin: .2cqh 0; overflow-wrap: anywhere; }
.mods-msg.bad { color: #e9806c; } .mods-msg.good { color: #9fd49a; } .mods-msg.warn { color: #e6c36b; }
.mods-editor { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 1.2cqw; align-items: start; font-size: 1.5cqw; }
.mods-editor .ed-left { min-width: 0; }
.mods-editor .ed-side { display: flex; flex-direction: column; gap: .5cqh; min-width: 0; }
.mods-editor canvas { display: block; border: 2px solid var(--edge-d); background: #000; image-rendering: pixelated; cursor: crosshair; }
.mods-editor canvas:focus { outline: 2px solid var(--gold); }
.mods-editor label { display: flex; flex-wrap: wrap; align-items: center; gap: .4cqw; font-size: 1.4cqw; }
.mods-editor input[type=text], .mods-editor input[type=number], .mods-editor select { font: 1.4cqw var(--font-body); background: #120d09; color: #e8d9b4; border: 1px solid var(--edge-d); padding: .2cqh .4cqw; min-width: 0; }
.mods-editor input[type=number] { width: 5cqw; }
.mods-editor input[type=text] { width: 15cqw; }
.mods-editor-h { font-size: 2.6cqw; margin: 0 0 .3cqh; }
.mods-editor details summary { cursor: pointer; font-family: var(--font-display); color: var(--gold); font-size: 1.7cqw; }
.mods-editor .tools { display: flex; flex-wrap: wrap; gap: .3cqw; }
.mods-editor .tools .dfbtn { min-width: 0; }
.mods-editor .ed-top { display: flex; flex-wrap: wrap; gap: .4cqw; align-items: center; }
.mods-editor .ed-msgs { max-height: 11cqh; overflow-y: auto; }
.mods-editor .previews { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5cqw; }
.mods-editor .previews:empty { display: none; }
.mods-editor .previews canvas { width: 100%; height: auto; cursor: default; }
/* a pack's person answers for himself: only his own answers, and Goodbye, whatever other modules hang on the panel */
.dlg.own227 .btns > *:not(#d-bye):not(#d-answer) { display: none !important; }
.dlg.own227 .topics > *:not([data-choice]) { display: none !important; }
#mods-act { position: absolute; left: 50%; top: 60%; transform: translateX(-50%); width: 18cqw; height: 1.1cqh; border: 1px solid var(--gold); background: rgba(0,0,0,.55); pointer-events: none; z-index: 6; }
#mods-act div { height: 100%; width: 0; background: var(--gold); }
.mods-note { font-size: 1.7cqw; padding: 1cqh 0; }
`;
    document.head.appendChild(s);
  }
  const panelRoot = () => document.getElementById('modal-panel');
  function listMsgs(host, r) {
    host.textContent = '';
    for (const e of r.errors.slice(0, 12)) host.appendChild(el('div', { class: 'mods-msg bad' }, e));
    for (const w of r.warnings.slice(0, 6)) host.appendChild(el('div', { class: 'mods-msg warn' }, w));
  }
  function download(name, text) {
    try {
      const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name });
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); return true;
    } catch (e) { return false; }
  }

  // ------------------------------------------------------------------ the Mod dungeons panel
  const OURS = [   // [the map's id, its name, what it is in one line]
    { id: 'under_oakhaven', version: '2.0.0', name: 'Under Oakhaven', dungeons: [['unbound', 'The shut vault', 'Nine of the town\'s dead are humming down there. Somebody has to quiet them.'], ['drains', 'The town drains', 'A bell is hidden from the Synod, and a man is listening for it.']] },
    { id: 'under_cinderhold', version: '2.1.0', name: 'Under Cinderhold', dungeons: [['wall', 'The Nine Hundred\'s Wall', 'A shift is still on, because nobody ever knocked it off.'], ['warm', 'The Warm Wall', 'The hottest rock in the Tiers, and the people whose own heat has gone out.']] },
    { id: 'under_sandglass_bazaar', version: '2.0.0', name: 'Under Sandglass Bazaar', dungeons: [['sandway', 'The sand-way', 'An old road where the sand says when to walk, when to hurry and when to hide.']] },
  ];
  async function fetchOurs(id) {
    const no = t => ({ ok: false, errors: [t], warnings: [], mod: null }); if (!OURS.some(p => p.id === id)) return no('No such pack.');
    try {
      const a = await fetch('mods/cymatic/' + id + '.json', { credentials: 'omit', cache: 'no-cache' }); if (!a.ok) return no('It could not be fetched. Try again when you are online.');
      const text = await a.text(), v = validate(text); if (!v.ok) return v; if (v.mod.id !== id) return no('That is not the pack it says it is.');
      return install(text);
    } catch (e) { return no('It could not be fetched. Try again when you are online.'); }
  }
  // Ours first, by their cities; what others made, and what makes them, below. It opens over a game, or over the title (from Extras), where
  // there is nobody yet to go down: there Add works as it does anywhere, and Enter asks who is going.
  const onTitle = () => typeof G === 'undefined' || G.state === 'title' || !G.player || !G.map;
  const phone = () => { try { return !!G.touchMode || matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
  function shell(title, close) {
    installStyle(); const top = onTitle(); openModal('', 'mods'); if (!top) G.state = 'panel';   // (over the title the state stays, as Extras has it, so Escape goes back there)
    const wrap = el('div', { class: 'mods-panel' + (phone() ? ' touch' : '') }); wrap.appendChild(el('h2', null, title));
    const x = el('button', { class: 'dfbtn small close', id: 'x' }, 'Close'); x.onclick = close || (() => { closeModal(); if (!top) G.state = 'play'; }); wrap.appendChild(x); panelRoot().appendChild(wrap); return wrap;
  }
  let going = null;   // { mod, map }: chosen on the title, gone down to as soon as somebody is there to go
  function whoGoes(modId, md) {
    const wrap = shell(md.name), row = el('div', { class: 'mods-row' }), b = (id, t, f) => { const q = el('button', { class: 'dfbtn small', id }, t); q.onclick = f; row.appendChild(q); };
    const go = btn => { const q = document.getElementById(btn); if (!q) return; closeModal(); q.click(); going = { mod: modId, map: md.id }; };
    wrap.appendChild(el('p', { class: 'mods-msg' }, 'Somebody has to go down. Begin a traveller, or load one, and you will be taken to the stair.'));
    if (typeof G !== 'undefined' && G.player && G.map && !whyNot()) b('mods-goon', 'Go on with ' + G.player.name, () => { closeModal(); hide('#title'); G.state = 'play'; descend(modId, md.id); });
    b('mods-begin', 'Begin a new traveller', () => go('btn-new')); b('mods-load', 'Load a saved game', () => go('btn-load')); b('mods-back', 'Back', () => renderModsPanel()); wrap.appendChild(row);
  }
  function goDown() {   // every step: nothing to do unless somebody chose a dungeon on the title
    if (!going) return; if (G.state === 'title') { going = null; return; } if (G.state !== 'play' || !G.map || !G.player) return;
    const g = going; going = null; descend(g.mod, g.map);
  }
  // whoever is below already (he left for the title from there, or his save was made there) comes up first: a place is alive only when it is entered
  function descend(modId, mapLocal) { if (G.mapId.indexOf('mod:') === 0) leave(); const r = enter(modId, mapLocal); if (!r.ok) msg(r.why, 'warn', 6000); }
  function renderModsPanel(note) {
    settle(); const top = onTitle(), wrap = shell('Dungeons under the cities'), inside = !top && G.mapId.indexOf('mod:') === 0;
    const out = el('div', { class: 'mods-msg', id: 'mods-out', role: 'status' }); if (note) { out.textContent = note; }
    const why = top ? '' : whyNot(), btn = (host, attrs, text, f, off) => { const b = el('button', Object.assign({ class: 'dfbtn small' }, attrs), text); b.disabled = !!off; b.onclick = f; host.appendChild(b); return b; };
    if (inside) {
      const row = el('div', { class: 'mods-row' }); row.appendChild(el('span', { class: 'grow' }, 'You are inside ' + G.map.name + '.'));
      btn(row, { id: 'mods-leave' }, 'Leave the dungeon', () => leave()); wrap.appendChild(row);
    } else if (why) wrap.appendChild(el('p', { class: 'mods-msg warn' }, why));
    const enterBtn = (host, mod, md) => btn(host, { 'data-enter': mod.id + ':' + md.id }, 'Enter', () => { if (onTitle()) { whoGoes(mod.id, md); return; } const r = enter(mod.id, md.id); if (!r.ok) out.textContent = r.why; }, !!why || inside);
    const switches = (host, rec) => {
      btn(host, { 'data-toggle': rec.id }, rec.on ? 'Enabled' : 'Disabled', () => { if (!setEnabled(rec.id, !rec.on)) out.textContent = 'Leave the dungeon first.'; else renderModsPanel(); });
      btn(host, { 'data-remove': rec.id }, 'Remove', () => { if (!remove(rec.id)) out.textContent = 'Leave the dungeon first.'; else renderModsPanel('Removed ' + rec.mod.name + '. Your saves are untouched.'); });
    };
    // ours: three fixed files of our own site, and what comes back goes through the same install as a stranger's
    wrap.appendChild(el('h3', null, 'With the game')); wrap.appendChild(out);
    for (const p of OURS) {
      const rec = lib.mods.find(m => m.id === p.id), box = el('div', { class: 'mods-city', 'data-ours': p.id }), head = el('div', { class: 'mods-row head' }); head.appendChild(el('b', { class: 'grow' }, p.name));
      const add = b => { b.disabled = true; out.textContent = 'Fetching ' + p.name + '.'; fetchOurs(p.id).then(r => { if (G.openPanel !== 'mods' || !b.isConnected) return; if (r.ok) renderModsPanel('Added ' + r.mod.name + '.'); else { b.disabled = false; out.textContent = r.errors[0]; } }); };
      if (rec && rec.mod.version !== p.version) { const b = btn(head, { 'data-renew': p.id }, 'Bring in the new copy', () => add(b), insideMod(p.id)); }
      if (rec) switches(head, rec); box.appendChild(head);
      for (const [id, name, line] of p.dungeons) {
        const row = el('div', { class: 'mods-row', 'data-dungeon': id }), g = el('span', { class: 'grow' }, name), md = rec && rec.mod.maps.find(m => m.id === id); g.appendChild(el('small', null, line)); row.appendChild(g);
        if (!md) { const b = btn(row, { 'data-add': p.id + ':' + id, 'aria-label': 'Add ' + name }, 'Add', () => add(b), insideMod(p.id)); } else if (rec.on) enterBtn(row, rec.mod, md);
        box.appendChild(row);
      }
      wrap.appendChild(box);
    }
    wrap.appendChild(el('h3', null, 'Made by others'));
    const others = lib.mods.filter(m => !OURS.some(p => p.id === m.id));
    if (!others.length) wrap.appendChild(el('p', { class: 'mods-msg' }, 'None yet. Bring in a .json file here, or build a dungeon of your own in the editor.'));
    for (const rec of others) {
      const mod = rec.mod, row = el('div', { class: 'mods-row', 'data-mod': mod.id });
      const g = el('span', { class: 'grow' }, mod.name + ' ' + mod.version); g.appendChild(el('small', null, 'by ' + mod.author + ' · ' + mod.maps.length + ' dungeon' + (mod.maps.length === 1 ? '' : 's') + (mod.description ? ' · ' + mod.description : '')));
      row.appendChild(g); switches(row, rec);
      btn(row, { 'data-export': mod.id }, 'Export', () => { download(mod.id + '.mod.json', exportText(mod)); out.textContent = 'Exported ' + mod.id + '.mod.json'; }); wrap.appendChild(row);
      if (rec.on) for (const md of mod.maps) { const r2row = el('div', { class: 'mods-row', style: 'margin-left:2cqw' }); r2row.appendChild(el('span', { class: 'grow' }, md.name + ' (' + md.w + '×' + md.h + ')')); enterBtn(r2row, mod, md); wrap.appendChild(r2row); }
    }
    const file = el('input', { type: 'file', accept: '.json,application/json', id: 'mods-file', 'aria-label': 'Choose a mod file' });
    const ta = el('textarea', { id: 'mods-paste', placeholder: 'Or paste a mod here', 'aria-label': 'Paste a mod' });
    const msgs = el('div', { id: 'mods-errs' });
    const doImport = (text) => {
      const r = install(text);
      if (r.ok) { renderModsPanel('Imported ' + r.mod.name + (r.replaced ? ' (replaced the earlier copy)' : '') + (r.warnings.length ? ' with ' + r.warnings.length + ' adjustment(s).' : '.')); }
      else { listMsgs(msgs, r); msgs.scrollIntoView({ block: 'nearest' }); out.textContent = 'That mod was rejected; nothing was installed.'; out.className = 'mods-msg bad'; }
    };
    file.onchange = () => { const f = file.files && file.files[0]; if (!f) return; if (f.size > LIM.fileChars * 4) { out.textContent = 'That file is too large for a mod.'; return; } const rd = new FileReader(); rd.onload = () => doImport(String(rd.result || '')); rd.readAsText(f); };
    const imp = el('button', { class: 'dfbtn small', id: 'mods-import' }, 'Import pasted text'); imp.onclick = () => doImport(ta.value);
    const ed = el('button', { class: 'dfbtn small', id: 'mods-open-editor' }, top ? 'The dungeon editor opens in play' : 'Open the dungeon editor'); ed.onclick = () => openEditor(); ed.disabled = top;
    wrap.appendChild(file); wrap.appendChild(ta);
    const bar = el('div', { class: 'mods-row' }); bar.appendChild(imp); bar.appendChild(ed); wrap.appendChild(bar);
    wrap.appendChild(msgs);
    wrap.appendChild(el('p', { class: 'mods-msg' }, 'What others make is data only: it cannot run code. Anything unrecognised is refused, and your saves never depend on it.'));
  }

  // ------------------------------------------------------------------ the dungeon editor
  const ED = { draft: null, tool: 'wall', brush: 't_stone', ent: 'hound', cx: 1, cy: 1, extra: {}, meta: null, cs: 12, painting: false, last: null };
  function newDraft() {
    const w = 20, h = 14, grid = [];
    for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) r.push(x === 0 || y === 0 || x === w - 1 || y === h - 1 ? 't_stone' : '.'); grid.push(r); }
    grid[2][2] = 'S'; grid[h - 3][w - 3] = 'X';
    return { id: 'hall', name: 'My Dungeon', w, h, floor: 't_flag', ceil: 't_stone', ambient: 0.18, fog: 12, music: 'dungeon', startDir: 0, grid, entities: [] };
  }
  const MAPKEYS = ['ambient', 'fog', 'music', 'startDir'];
  // editor model <-> schema map
  function draftToMod() {
    const d = ED.draft, used = new Set();
    for (const row of d.grid) for (const c of row) if (c.length > 2) used.add(c);
    const walls = WALL_TEX2.filter(t => used.has(t));
    const rows = d.grid.map(row => row.map(c => (c.length > 2) ? String(walls.indexOf(c) + 1) : c).join(''));
    const map = Object.assign({}, d.rest, { id: d.id, name: d.name, w: d.w, h: d.h, floor: d.floor, ceil: d.ceil, walls, rows, ambient: d.ambient, fog: d.fog, music: d.music, startDir: d.startDir, entities: d.entities.map(e => Object.assign({}, e)) });
    const m = ED.meta;
    const mod = { schemaVersion: m.v === 2 ? 2 : 1, id: m.id, version: m.version, name: m.name, author: m.author, maps: [map] };
    if (m.description) mod.description = m.description;
    for (const k of ['enemies', 'items', 'npcs', 'quests']) if (ED.extra[k] && ED.extra[k].length) mod[k] = JSON.parse(JSON.stringify(ED.extra[k]));
    return mod;
  }
  function modToDraft(mod) {
    const md = mod.maps[0];
    const grid = md.rows.map(r => Array.from(r).map(c => (c >= '1' && c <= '8') ? md.walls[+c - 1] : c));
    ED.draft = { id: md.id, name: md.name, w: md.w, h: md.h, floor: md.floor, ceil: md.ceil, ambient: md.ambient, fog: md.fog, music: md.music, startDir: md.startDir, grid, entities: md.entities.map(e => Object.assign({}, e)) };
    // what the editor has no tool for (all of version 2's map fields) rides along untouched
    const rest = {}; for (const k of Object.keys(md)) if (!has(ED.draft, k) && k !== 'walls' && k !== 'rows') rest[k] = JSON.parse(JSON.stringify(md[k])); if (Object.keys(rest).length) ED.draft.rest = rest;
    ED.meta = { v: mod.schemaVersion, id: mod.id, version: mod.version, name: mod.name, author: mod.author, description: mod.description || '' };
    ED.extra = {}; for (const k of ['enemies', 'items', 'npcs', 'quests']) if (mod[k]) ED.extra[k] = JSON.parse(JSON.stringify(mod[k]));
    // the first map only is editable; other maps ride along untouched
    ED.otherMaps = mod.maps.slice(1).map(m => JSON.parse(JSON.stringify(m)));
  }
  function currentMod() { const mod = draftToMod(); if (ED.otherMaps && ED.otherMaps.length) mod.maps = mod.maps.concat(ED.otherMaps); return mod; }
  function slug(s) { const t = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20); return /^[a-z]/.test(t) ? t : 'm_' + t; }
  function validateDraft() { return validate(currentMod()); }

  const texColour = {};
  function colourOf(tex) {
    if (texColour[tex]) return texColour[tex];
    let c = '#555';
    try {
      const d = Engine.textures[tex]; let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 7) { const p = d[i]; r += p & 255; g += (p >> 8) & 255; b += (p >> 16) & 255; n++; }
      c = 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')';
    } catch (e) { /* fallback grey */ }
    return (texColour[tex] = c);
  }
  const ENT_COL = { enemy: '#e24b4b', item: '#e6c34a', prop: '#9a7a4a', npc: '#58b8e0' };
  function paint(cv) {
    const d = ED.draft, cs = ED.cs, ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
      const c = d.grid[y][x];
      ctx.fillStyle = c.length > 2 ? colourOf(c) : colourOf(d.floor);
      if (c === '.' || c === 'S' || c === 'X' || c === 'D') { ctx.globalAlpha = 0.55; ctx.fillRect(x * cs, y * cs, cs, cs); ctx.globalAlpha = 1; } else ctx.fillRect(x * cs, y * cs, cs, cs);
      if (c === 'D') { ctx.fillStyle = '#b07a3a'; ctx.fillRect(x * cs + 1, y * cs + cs / 2 - 1, cs - 2, 3); }
      if (c === 'S' || c === 'X') { ctx.fillStyle = c === 'S' ? '#3ddc84' : '#b46bff'; ctx.fillRect(x * cs + 2, y * cs + 2, cs - 4, cs - 4); ctx.fillStyle = '#000'; ctx.font = 'bold ' + Math.max(8, cs - 4) + 'px monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(c, x * cs + cs / 2, y * cs + cs / 2 + 1); }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
    for (let x = 0; x <= d.w; x++) { ctx.beginPath(); ctx.moveTo(x * cs + 0.5, 0); ctx.lineTo(x * cs + 0.5, d.h * cs); ctx.stroke(); }
    for (let y = 0; y <= d.h; y++) { ctx.beginPath(); ctx.moveTo(0, y * cs + 0.5); ctx.lineTo(d.w * cs, y * cs + 0.5); ctx.stroke(); }
    for (const e of d.entities) { ctx.fillStyle = ENT_COL[e.kind] || '#fff'; ctx.beginPath(); ctx.arc(e.x * cs, e.y * cs, Math.max(2.5, cs * 0.3), 0, 6.283); ctx.fill(); ctx.strokeStyle = '#000'; ctx.stroke(); }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(ED.cx * cs + 1, ED.cy * cs + 1, cs - 2, cs - 2);
  }
  function entRef(e) { return e.type || e.item || e.sprite || e.npc || e.modEnemy || e.modItem; }
  function apply(cx, cy) {
    const d = ED.draft; if (cx < 0 || cy < 0 || cx >= d.w || cy >= d.h) return;
    const cell = d.grid[cy][cx], tool = ED.tool;
    const clearEnts = () => { d.entities = d.entities.filter(e => !(Math.floor(e.x) === cx && Math.floor(e.y) === cy)); };
    if (tool === 'wall') { if (cell === 'S' || cell === 'X') return; clearEnts(); d.grid[cy][cx] = ED.brush; }
    else if (tool === 'floor') { if (cell === 'S' || cell === 'X') return; d.grid[cy][cx] = '.'; }
    else if (tool === 'door') { if (cell === 'S' || cell === 'X') return; clearEnts(); d.grid[cy][cx] = 'D'; }
    else if (tool === 'start' || tool === 'exit') {
      const ch = tool === 'start' ? 'S' : 'X'; if (cell === (tool === 'start' ? 'X' : 'S')) return;
      for (const row of d.grid) for (let i = 0; i < row.length; i++) if (row[i] === ch) row[i] = '.';
      clearEnts(); d.grid[cy][cx] = ch;
    } else if (tool === 'erase') clearEnts();
    else {
      if (cell !== '.' && cell !== 'S') return;
      const ref = ED.ent; if (!ref) return;
      const x = cx + 0.5, y = cy + 0.5;
      d.entities = d.entities.filter(e => !(Math.floor(e.x) === cx && Math.floor(e.y) === cy && e.kind === tool));
      const e = { kind: tool, x, y };
      if (tool === 'enemy') { if (ref.indexOf('mod:') === 0) e.modEnemy = ref.slice(4); else e.type = ref; }
      else if (tool === 'item') { if (ref.indexOf('mod:') === 0) e.modItem = ref.slice(4); else e.item = ref; }
      else if (tool === 'prop') e.sprite = ref; else if (tool === 'npc') e.npc = ref.slice(4);
      d.entities.push(e);
    }
  }
  function resizeDraft(w, h) {
    const d = ED.draft; w = clampN(w | 0, LIM.mapMin, LIM.mapMax); h = clampN(h | 0, LIM.mapMin, LIM.mapMax);
    const grid = [];
    for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) r.push((d.grid[y] && d.grid[y][x]) || (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? 't_stone' : '.')); grid.push(r); }
    d.w = w; d.h = h; d.grid = grid;
    d.entities = d.entities.filter(e => e.x < w && e.y < h);
    // keep exactly one S and X where possible
    let s = false, x = false; for (const row of grid) for (const c of row) { if (c === 'S') s = true; if (c === 'X') x = true; }
    if (!s) grid[1][1] = 'S'; if (!x) grid[h - 2][w - 2] = grid[h - 2][w - 2] === 'S' ? 'S' : 'X';
    ED.cx = Math.min(ED.cx, w - 1); ED.cy = Math.min(ED.cy, h - 1);
  }
  function saveDraft() {
    try { const t = JSON.stringify(currentMod()); if (t.length < LIM.fileChars) localStorage.setItem('octave.mods.draft.v1', t); } catch (e) { /* storage may be off */ }
  }
  function loadDraft() {
    try {
      const t = localStorage.getItem('octave.mods.draft.v1'); if (!t) return false;
      const r = validate(t); if (!r.ok) return false; modToDraft(r.mod); return true;
    } catch (e) { return false; }
  }
  function entityChoices(tool) {
    const mod = ED.extra || {};
    if (tool === 'enemy') return ENEMY_BASES.filter(enemyBaseOk).map(v => [v, v]).concat((mod.enemies || []).map(e => ['mod:' + e.id, e.name + ' (mod)']));
    if (tool === 'item') return catalogItems().map(v => [v, (typeof ITEMS !== 'undefined' && ITEMS[v] ? ITEMS[v].name : v)]).concat((mod.items || []).map(i => ['mod:' + i.id, i.name + ' (mod)']));
    if (tool === 'prop') return PROPS.filter(p => liveHas('spr', p)).map(v => [v, v]);
    if (tool === 'npc') return (mod.npcs || []).map(n => ['mod:' + n.id, n.name]);
    return [];
  }
  function openEditor(opts) {
    installStyle();
    if (!(opts && opts.keep) || !ED.draft) { if (!ED.draft) { if (!loadDraft()) { ED.draft = newDraft(); ED.meta = { id: 'my_mod', version: '1.0.0', name: 'My Dungeon Mod', author: 'Anonymous', description: '' }; ED.extra = {}; ED.otherMaps = []; } } }
    G.state = 'panel';
    openModal('', 'modedit'); const root = panelRoot();
    const compact = window.innerWidth < 900 || window.innerHeight < 560;
    const wrap = el('div', { class: 'mods-panel' });
    wrap.appendChild(el('h2', { class: 'mods-editor-h' }, 'Dungeon editor'));
    const back = el('button', { class: 'dfbtn small close', id: 'x' }, 'Close'); back.onclick = () => { saveDraft(); renderModsPanel(); };
    if (compact) {
      wrap.appendChild(back);
      wrap.appendChild(el('p', { class: 'mods-note', id: 'ed-compact' }, 'The dungeon editor needs a larger window (at least 900 by 560). Please use a larger window, or full screen.'));
      root.appendChild(wrap); return;
    }
    wrap.appendChild(back);
    const ed = el('div', { class: 'mods-editor' });
    // left: canvas
    const left = el('div', { class: 'ed-left' });
    const cv = el('canvas', { id: 'ed-grid', tabindex: '0', role: 'application', 'aria-label': 'Dungeon grid. Arrow keys move the cursor, Enter applies the tool, Delete removes things.' });
    left.appendChild(cv);
    const prevHost = el('div', { class: 'previews', id: 'ed-previews' });
    ed.appendChild(left);
    const side = el('div', { class: 'ed-side' });
    // header fields
    const top = el('div', { class: 'ed-top' });
    const lab = (text, input) => { const l = el('label', null, text); l.appendChild(input); return l; };
    const name = el('input', { type: 'text', id: 'ed-name', maxlength: String(LIM.name), value: ED.draft.name, 'aria-label': 'Dungeon name' });
    name.oninput = () => { ED.draft.name = name.value; ED.meta.name = name.value; if (ED.meta.id === 'my_mod' || ED.meta.id === slug(ED.meta.name)) { /* keep */ } refresh(); };
    const author = el('input', { type: 'text', id: 'ed-author', maxlength: String(LIM.author), value: ED.meta.author, 'aria-label': 'Author' });
    author.oninput = () => { ED.meta.author = author.value; refresh(); };
    const modid = el('input', { type: 'text', id: 'ed-modid', maxlength: '24', value: ED.meta.id, 'aria-label': 'Mod id' });
    modid.oninput = () => { ED.meta.id = modid.value; refresh(); };
    top.appendChild(lab('Name ', name)); top.appendChild(lab('Author ', author)); top.appendChild(lab('Mod id ', modid));
    side.appendChild(top);
    const dims = el('div', { class: 'ed-top' });
    const wI = el('input', { type: 'number', id: 'ed-w', min: String(LIM.mapMin), max: String(LIM.mapMax), value: String(ED.draft.w), 'aria-label': 'Width' });
    const hI = el('input', { type: 'number', id: 'ed-h', min: String(LIM.mapMin), max: String(LIM.mapMax), value: String(ED.draft.h), 'aria-label': 'Height' });
    const onSize = () => { resizeDraft(+wI.value || ED.draft.w, +hI.value || ED.draft.h); wI.value = ED.draft.w; hI.value = ED.draft.h; fit(); refresh(); };
    wI.onchange = hI.onchange = onSize;
    dims.appendChild(lab('Width ', wI)); dims.appendChild(lab('Height ', hI));
    const sel = (id, list, cur, onch, label) => { const s = el('select', { id, 'aria-label': label }); for (const v of list) { const o = el('option', { value: v }, v === null ? 'none' : v); if (v === cur) o.selected = true; s.appendChild(o); } s.onchange = () => onch(s.value === 'none' ? null : s.value); return s; };
    dims.appendChild(lab('Floor ', sel('ed-floor', FLOOR_TEX, ED.draft.floor, v => { ED.draft.floor = v; refresh(); }, 'Floor texture')));
    dims.appendChild(lab('Ceiling ', sel('ed-ceil', CEIL_TEX, ED.draft.ceil, v => { ED.draft.ceil = v; refresh(); }, 'Ceiling texture')));
    dims.appendChild(lab('Music ', sel('ed-music', MUSIC, ED.draft.music, v => { ED.draft.music = v; refresh(); }, 'Music')));
    dims.appendChild(lab('Facing ', sel('ed-dir', ['0', '90', '180', '270'], String(ED.draft.startDir), v => { ED.draft.startDir = +v; refresh(); }, 'Start direction in degrees')));
    side.appendChild(dims);
    // tools
    const tools = el('div', { class: 'tools', role: 'toolbar', 'aria-label': 'Tools' });
    const TOOLS = [['wall', 'Wall'], ['floor', 'Floor'], ['door', 'Door'], ['start', 'Start'], ['exit', 'Exit'], ['enemy', 'Enemy'], ['item', 'Item'], ['prop', 'Prop'], ['npc', 'NPC'], ['erase', 'Remove things']];
    const toolBtns = {};
    for (const [id, label] of TOOLS) { const b = el('button', { class: 'dfbtn small', 'data-tool': id }, label); b.onclick = () => { ED.tool = id; fillChoice(); markTools(); cv.focus(); }; toolBtns[id] = b; tools.appendChild(b); }
    side.appendChild(tools);
    const choiceHost = el('div', { class: 'ed-top' }); side.appendChild(choiceHost);
    function markTools() { for (const id in toolBtns) toolBtns[id].classList.toggle('sel', id === ED.tool); }
    function fillChoice() {
      choiceHost.textContent = '';
      if (ED.tool === 'wall') {
        const s = el('select', { id: 'ed-brush', 'aria-label': 'Wall texture' });
        for (const t of WALL_TEX.filter(t => liveHas('tex', t))) { const o = el('option', { value: t }, t.replace(/^t_/, '')); if (t === ED.brush) o.selected = true; s.appendChild(o); }
        s.onchange = () => { ED.brush = s.value; }; choiceHost.appendChild(lab('Wall texture ', s));
      } else if (['enemy', 'item', 'prop', 'npc'].includes(ED.tool)) {
        const ch = entityChoices(ED.tool);
        if (!ch.length) { choiceHost.appendChild(el('span', { class: 'mods-msg' }, 'No ' + ED.tool + 's available (NPCs come from an imported mod).')); ED.ent = null; return; }
        if (!ch.some(c => c[0] === ED.ent)) ED.ent = ch[0][0];
        const s = el('select', { id: 'ed-ent', 'aria-label': 'What to place' });
        for (const [v, l] of ch) { const o = el('option', { value: v }, l); if (v === ED.ent) o.selected = true; s.appendChild(o); }
        s.onchange = () => { ED.ent = s.value; }; choiceHost.appendChild(lab('Place ', s));
      }
    }
    // actions
    const acts = el('div', { class: 'tools' });
    const mk = (id, text, fn) => { const b = el('button', { class: 'dfbtn small', id }, text); b.onclick = fn; acts.appendChild(b); return b; };
    const bPrev = mk('ed-preview', 'Preview', () => { preview(prevHost); });
    const bPlay = mk('ed-playtest', 'Playtest', () => { const r = playtest(); if (!r.ok) status.textContent = r.why || r.errors.join('; '); });
    const bExp = mk('ed-export', 'Export', () => { const r = validateDraft(); if (!r.ok) return; saveDraft(); download(r.mod.id + '.mod.json', exportText(r.mod)); status.textContent = 'Exported ' + r.mod.id + '.mod.json'; });
    const bAdd = mk('ed-install', 'Add to my mods', () => { const r = install(currentMod()); status.textContent = r.ok ? 'Added ' + r.mod.name + ' to your mods.' : r.errors[0]; });
    mk('ed-new', 'New', () => { ED.draft = newDraft(); ED.meta = { id: 'my_mod', version: '1.0.0', name: 'My Dungeon Mod', author: 'Anonymous', description: '' }; ED.extra = {}; ED.otherMaps = []; openEditor({ keep: true }); });
    side.appendChild(acts);
    const status = el('div', { class: 'mods-msg', id: 'ed-status', role: 'status' }); left.appendChild(status);
    const msgs = el('div', { class: 'ed-msgs', id: 'ed-msgs', 'aria-live': 'polite' }); left.appendChild(msgs);
    // import
    const imp = el('details'); imp.appendChild(el('summary', null, 'Import a mod into the editor'));
    const file = el('input', { type: 'file', accept: '.json,application/json', id: 'ed-file', 'aria-label': 'Choose a mod file to edit' });
    const ta = el('textarea', { id: 'ed-paste', placeholder: 'Or paste a mod here, then Import', 'aria-label': 'Paste a mod' });
    const doImport = (text) => {
      const r = validate(text);
      if (!r.ok) { listMsgs(msgs, r); status.textContent = 'Rejected: nothing was changed.'; return; }
      modToDraft(r.mod); openEditor({ keep: true });
    };
    file.onchange = () => { const f = file.files && file.files[0]; if (!f || f.size > LIM.fileChars * 4) return; const rd = new FileReader(); rd.onload = () => doImport(String(rd.result || '')); rd.readAsText(f); };
    const bImp = el('button', { class: 'dfbtn small', id: 'ed-import' }, 'Import'); bImp.onclick = () => doImport(ta.value);
    imp.appendChild(file); imp.appendChild(ta); imp.appendChild(bImp); side.appendChild(imp);
    ed.appendChild(side); ed.appendChild(prevHost); wrap.appendChild(ed); root.appendChild(wrap);

    // sizing: fit the grid to the space left of the side panel
    function fit() {
      const d = ED.draft, pr = root.getBoundingClientRect();
      const availW = Math.max(200, pr.width * 0.46), availH = Math.max(200, window.innerHeight * 0.42);
      ED.cs = clampN(Math.floor(Math.min(availW / d.w, availH / d.h)), 6, 22);
      cv.width = d.w * ED.cs; cv.height = d.h * ED.cs; cv.style.width = cv.width + 'px'; cv.style.height = cv.height + 'px';
      paint(cv);
    }
    function refresh() {
      paint(cv);
      const r = validateDraft(); listMsgs(msgs, r);
      if (r.ok && !msgs.childNodes.length) msgs.appendChild(el('div', { class: 'mods-msg good' }, 'Valid. This dungeon passes every check.'));
      else if (r.ok) msgs.insertBefore(el('div', { class: 'mods-msg good' }, 'Valid (with adjustments).'), msgs.firstChild);
      for (const b of [bPrev, bPlay, bExp, bAdd]) b.disabled = !r.ok;
      if (bPlay) bPlay.disabled = !r.ok || !!whyNot() || G.mapId.indexOf('mod:') === 0;
      saveDraft();
    }
    const at = ev => { const r = cv.getBoundingClientRect(); return [Math.floor((ev.clientX - r.left) * cv.width / r.width / ED.cs), Math.floor((ev.clientY - r.top) * cv.height / r.height / ED.cs)]; };
    cv.addEventListener('pointerdown', ev => { ev.preventDefault(); cv.focus(); ED.painting = true; const [x, y] = at(ev); ED.cx = clampN(x, 0, ED.draft.w - 1); ED.cy = clampN(y, 0, ED.draft.h - 1); apply(x, y); ED.last = x + ',' + y; refresh(); try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ } });
    cv.addEventListener('pointermove', ev => { if (!ED.painting) return; const [x, y] = at(ev); const k = x + ',' + y; if (k === ED.last) return; ED.last = k; if (['start', 'exit', 'enemy', 'item', 'prop', 'npc'].includes(ED.tool)) return; ED.cx = clampN(x, 0, ED.draft.w - 1); ED.cy = clampN(y, 0, ED.draft.h - 1); apply(x, y); refresh(); });
    const up = () => { ED.painting = false; ED.last = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('keydown', ev => {
      const k = ev.key; let used = true;
      if (k === 'ArrowLeft') ED.cx = Math.max(0, ED.cx - 1); else if (k === 'ArrowRight') ED.cx = Math.min(ED.draft.w - 1, ED.cx + 1);
      else if (k === 'ArrowUp') ED.cy = Math.max(0, ED.cy - 1); else if (k === 'ArrowDown') ED.cy = Math.min(ED.draft.h - 1, ED.cy + 1);
      else if (k === 'Enter' || k === ' ') apply(ED.cx, ED.cy);
      else if (k === 'Delete' || k === 'Backspace') { const t = ED.tool; ED.tool = 'erase'; apply(ED.cx, ED.cy); ED.tool = t; }
      else used = false;
      if (used) { ev.preventDefault(); ev.stopPropagation(); refresh(); }
    });
    markTools(); fillChoice(); fit(); refresh();
  }

  // ---- Preview: render the draft with the game's own renderer from the start, four ways
  function preview(host) {
    const r = validateDraft(); if (!r.ok || typeof Engine === 'undefined') return false;
    host.textContent = '';
    const saved = { map: G.map, x: Engine.cam.x, y: Engine.cam.y, dir: Engine.cam.dir, pitch: Engine.cam.pitch, z: Engine.cam.z, bob: Engine.cam.bob };
    const tmp = lib.temp; let ok = true;
    try {
      const mod = r.mod; const fake = Object.assign({}, mod, { id: '_draft' });
      if (!lib.temp) { lib.temp = fake; activate(fake); }
      const m = buildMap(fake, fake.maps[0]); m.entities.forEach(hydrate);
      Engine.setMap(m);
      const s = m.spawn, base = s.dir;
      for (let i = 0; i < 4; i++) {
        Engine.cam.x = s.x; Engine.cam.y = s.y; Engine.cam.dir = base + i * Math.PI / 2; Engine.cam.pitch = 0; Engine.cam.z = 0.88; Engine.cam.bob = 0;
        Engine.render(m.entities, 0.5);
        const c = el('canvas', { 'aria-label': 'Preview, looking ' + ['ahead', 'right', 'behind', 'left'][i] }); const vh = (typeof VIEW_H === 'number' ? VIEW_H : Engine.VIEW_H) || Engine.canvas.height; c.width = Engine.canvas.width; c.height = vh;
        c.getContext('2d').drawImage(Engine.canvas, 0, 0, Engine.canvas.width, vh, 0, 0, Engine.canvas.width, vh); host.appendChild(c);
      }
    } catch (e) { console.warn('mods: preview failed', e); ok = false; host.appendChild(el('div', { class: 'mods-msg bad' }, 'Preview failed.')); }
    finally {
      if (!tmp && lib.temp) { deactivate(lib.temp); lib.temp = null; }
      Engine.setMap(saved.map); Object.assign(Engine.cam, { x: saved.x, y: saved.y, dir: saved.dir, pitch: saved.pitch, z: saved.z, bob: saved.bob });
    }
    return ok;
  }
  // ---- Playtest: really enter the draft with the player's character; the exit door returns to the editor
  function playtest() {
    const r = validateDraft(); if (!r.ok) return { ok: false, errors: r.errors };
    const why = whyNot(); if (why) return { ok: false, why };
    if (G.mapId.indexOf('mod:') === 0) return { ok: false, why: 'Leave this dungeon first.' };
    if (lib.temp) deactivate(lib.temp);
    lib.temp = Object.assign({}, r.mod, { id: '_draft' }); activate(lib.temp);
    const mapLocal = lib.temp.maps[0].id;
    const res = enter('_draft', mapLocal, { fresh: true });
    if (!res.ok) { deactivate(lib.temp); lib.temp = null; }
    return res;
  }

  // ------------------------------------------------------------------ boot
  function init() {
    try { wire(); } catch (e) { console.warn('mods: wiring failed', e); }
  }
  const api = {
    V1, V2, on: (c, modId) => { const mod = findActive(modId || (typeof G !== 'undefined' && G.map && G.map.modded) || ''); return !!mod && holds(mod, c); }, gift, given, addOurs: fetchOurs, oursVersion: id => (OURS.find(p => p.id === id) || {}).version || '', theirMods, still: quiet227, acting: () => (ACT ? { k: clampN(ACT.t / ACT.f.seconds, 0, 1), at: ACT.at } : null),
    LIM, WALL_TEX, FLOOR_TEX, CEIL_TEX, MUSIC, ENEMY_BASES, PROPS, NPC_SPRITES, PORTRAITS, ITEM_SPRITES, ITEM_KINDS, TRIGGERS, EFFECTS,
    validate, exportText, hashOf, catalogItems,
    install, setEnabled, remove, list: () => (settle(), lib.mods).map(m => ({ id: m.id, on: m.on, name: m.mod.name, version: m.mod.version, maps: m.mod.maps.map(x => x.id) })),
    get: id => { settle(); const r = lib.mods.find(m => m.id === id); return r ? r.mod : null; }, reload: () => { settled = true; loadLib(); },
    enter, leave, whyNot, fullId, buildMap, flagKey, onceKey, insideMod,
    panel: renderModsPanel, editor: openEditor, ED, draftToMod, currentMod, modToDraft, newDraft, resizeDraft, apply, preview, playtest, validateDraft,
    sanitizeSave, storedChars, state: lib, KEY,
  };
  api._init = init;
  return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = MODS;
else if (typeof document !== 'undefined') { try { MODS._init(); } catch (e) { console.warn('mods: init failed', e); } }
