// Phase 201: every keeper's gear (js/gear201.js). Run:
//   PREVIEW_URL=http://127.0.0.1:3902 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright tools/dev/one-browser.sh timeout 1500 node test/gear201.test.js
// The owner, 14 Dec 2026: "Build the realm gear for the keepers." Each of the seven keepers of Phase 114f and the Reach's
// four road keepers leaves a weapon and an armour piece chosen by the calling played, once, and late to a save that had
// already dealt with the keeper. The seven keepers' pieces are the ones on the approved sheets
// (tools/dev/gear114e/proto.html); the numbers are under the limits of 5 Dec. Writes no player saves.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:8777';
const ROOT = path.join(__dirname, '..');
let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };

(async () => {
  const src = fs.readFileSync(path.join(ROOT, 'js', 'gear201.js'), 'utf8');
  const M = require('../js/gear201.js');
  const CALL = ['blade', 'cantor', 'corsair', 'archivist', 'penitent', 'quarry'];
  const SEVEN = ['flint', 'note', 'lamp', 'nineteen', 'sant', 'tally', 'stray'], ROADS = ['hiss', 'queen', 'dog', 'bell'];
  check(JSON.stringify(M.CALLINGS) === JSON.stringify(CALL) && SEVEN.concat(ROADS).every((k) => M.KEEPERS[k]) && Object.keys(M.KEEPERS).length === 11, 'eleven keepers: the seven of Phase 114f and the Reach\'s four road keepers');

  // ---- the approved sheets are the source: every name on them, keeper by keeper and calling by calling
  const proto = fs.readFileSync(path.join(ROOT, 'tools', 'dev', 'gear114e', 'proto.html'), 'utf8');
  const sheet = [...proto.matchAll(/\[\['\w+', \[[^\]]*\], '((?:[^'\\]|\\.)*)'|\n\s+\['\w+', \[[^\]]*\], '((?:[^'\\]|\\.)*)'/g)].map((m) => (m[1] || m[2]).replace(/\\'/g, '\''));
  check(sheet.length === 84, 'the sheets hold eighty-four pieces (' + sheet.length + ')');
  const nameOf = (id) => (M.WEAPON_DEFS[id] || M.ARMOR_DEFS[id] || {}).name || M.OLD_NAMES[id] || null;
  const wrong = []; let n = 0;
  for (const k of SEVEN) for (const c of CALL) { const pr = M.pairFor(k, c) || []; for (const j of [0, 1]) { const want = sheet[n++], got = nameOf(pr[j]); if (got !== want && 'The ' + got !== want) wrong.push(k + '/' + c + ': ' + got + ' for ' + want); } }
  check(!wrong.length, 'each of the seven leaves exactly the pieces on its approved sheet, by calling' + (wrong.length ? ' (' + wrong.slice(0, 3).join('; ') + ')' : ''));
  const already = ['p98_ridge', 'p98_beamkey', 'a_p92_lamphood', 'a_p94_gloves', 'p95_stave', 'p97_hook', 'p100_mallet'], setp = ['a_p94_cap', 'p94_lever', 'a_p95_cowl', 'a_p95_sandals', 'a_p95_robe', 'a_p97_gloves', 'a_p97_wrap', 'a_p97_coat'];
  const used = new Set(); for (const k of SEVEN) for (const c of CALL) for (const id of M.pairFor(k, c)) used.add(id);
  check(already.concat(setp).every((id) => used.has(id) && M.OLD_NAMES[id]), 'what each keeper already left, and the set pieces the owner kept, are in the pairs as they were');
  check(Object.keys(M.WEAPON_DEFS).length === 58 && Object.keys(M.ARMOR_DEFS).length === 54, 'fifty-eight new weapons and fifty-four new armour pieces (' + Object.keys(M.WEAPON_DEFS).length + ', ' + Object.keys(M.ARMOR_DEFS).length + ')');
  let full = true; for (const k of SEVEN.concat(ROADS)) for (const c of CALL) { const pr = M.pairFor(k, c); if (!pr || !(M.WEAPON_DEFS[pr[0]] || M.OLD.includes(pr[0])) || !(M.ARMOR_DEFS[pr[1]] || M.OLD.includes(pr[1]))) full = false; }
  check(full, 'every keeper has a weapon and an armour piece for each of the six callings');
  const inPair = new Set(); for (const k of SEVEN.concat(ROADS)) for (const c of CALL) for (const id of M.pairFor(k, c)) inPair.add(id);
  check(Object.keys(M.WEAPON_DEFS).concat(Object.keys(M.ARMOR_DEFS)).every((id) => inPair.has(id)), 'and no piece is left over');
  // the Cantor's weapon from every keeper is something she sings with
  const sung = SEVEN.concat(ROADS).filter((k) => { const w = M.WEAPON_DEFS[M.pairFor(k, 'cantor')[0]]; return w && w.sung && w.voiceCost >= 1; });
  check(sung.length === 11, 'the Cantor\'s weapon from every keeper is something she sings with (' + sung.length + ' of 11)');
  check(nameOf(M.pairFor('note', 'cantor')[0]) === 'The Standing Note\'s Reed', 'the Standing Note\'s Reed, until now a trophy, is hers to sing with');
  // the owner, 5 Dec: "although these weapons are good they cannot be the best ones in the game by a long shot"
  const dps = (w) => (w.dmg[0] + w.dmg[1]) / 2 / (w.speed || 1), CAP = { body: 7, head: 3, shield: 3, hands: 2, feet: 2 };
  const overW = Object.entries(M.WEAPON_DEFS).filter(([, w]) => dps(w) > 16).map(([k, w]) => k + ' ' + dps(w).toFixed(1));
  const overA = Object.entries(M.ARMOR_DEFS).filter(([, a]) => !(a.ar <= CAP[a.slot])).map(([k, a]) => k + ' ' + a.ar);
  check(!overW.length && !overA.length, 'none of it is near the best in the game: no weapon over 16 damage a second, body armour 7 at most, a helm or shield 3, hands or feet 2' + (overW.length || overA.length ? ': ' + overW.concat(overA).join(', ') : ''));
  const eff = (w) => dps(w) * (w.g === 'nth' ? 1 + 1 / w.n : 1) + (w.g === 'burn' ? 1 : 0);
  const overE = Object.entries(M.WEAPON_DEFS).filter(([, w]) => eff(w) > 16.001).map(([k, w]) => k + ' ' + eff(w).toFixed(1));
  check(!overE.length, 'and the limit holds with the gift counted in: every third (or nineteenth) blow doubled, a burn of one a second' + (overE.length ? ': ' + overE.join(', ') : ''));
  // the Briar Queen leaves nothing of the Dry Flume's on the Stride
  check(!CALL.some((c) => M.pairFor('queen', c).some((id) => /^(p85_hook|a_p85_boots|a_p87_flu_cap)$/.test(id))), 'the Briar Queen hands out no Dry Flume set piece on the Stride');
  check(M.ARMOR_DEFS.a_p201_bellplate && M.ARMOR_DEFS.a_p201_bellplate.ar === 7, 'the Stray\'s Bell-Plate is armour 7, not 12');
  // the road keepers' pieces had no drawings: every one is marked [PROPOSED]
  const roadNew = []; for (const k of ROADS) for (const c of CALL) for (const id of M.pairFor(k, c)) if (M.WEAPON_DEFS[id] || M.ARMOR_DEFS[id]) roadNew.push(id);
  check(roadNew.length === 43 && roadNew.every((id) => M.PROPOSED.includes(id)) && M.PROPOSED.length === 43, 'the road keepers\' forty-three new pieces, and only they, are marked [PROPOSED] (' + roadNew.length + ')');
  check(!/Math\.random/.test(src.replace(/\/\/[^\n]*/g, '')), 'nothing is left to chance: no Math.random in the module');
  let thin = []; for (const id of Object.keys(M.WEAPON_DEFS).concat(Object.keys(M.ARMOR_DEFS))) { let g = null; try { g = M.grid(id); } catch (e) { g = null; } if (!g || g.filter(Boolean).length < 80) thin.push(id); }
  check(!thin.length, 'every new piece has its picture' + (thin.length ? ' (not: ' + thin.slice(0, 4).join(', ') + ')' : ''));
  const pics = new Set(Object.keys(M.WEAPON_DEFS).concat(Object.keys(M.ARMOR_DEFS)).map((id) => M.grid(id).join(',')));
  check(pics.size === 112, 'and no two pictures are the same (' + pics.size + ' of 112)');
  // French
  const tsvPath = path.join(ROOT, 'tools', 'i18n', 'p201-keepers.tsv');
  const tsv = (fs.existsSync(tsvPath) ? fs.readFileSync(tsvPath, 'utf8') : '').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
  const en = new Set(tsv.map((l) => l[0])), missing = M.TEXTS.filter((t) => !en.has(t));
  check(M.TEXTS.length > 200 && !missing.length && tsv.every((l) => l.length === 2 && l[1].trim()), 'every line has its French' + (missing.length ? ': missing ' + missing.length + ', ' + missing.slice(0, 2).join(' | ') : ''));
  const frText = fs.readFileSync(path.join(ROOT, 'locales', 'story', 'fr.json'), 'utf8');
  const frOf = new Map(tsv.map((l) => [l[0], l[1]])), unmerged = M.TEXTS.filter((t) => !/\{\d\}/.test(t) && !frText.includes(JSON.stringify((frOf.get(t) || '\u0000').trim()).slice(1, -1)));
  check(!unmerged.length, 'and it is merged into the game\'s story locale' + (unmerged.length ? ': ' + unmerged.length + ', ' + unmerged.slice(0, 2).join(' | ') : ''));
  // the page: the module is the last script but one, and the mast stays last
  const tags = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="js\/([\w-]+)\.js/g)].map((m) => m[1]);
  check(tags[tags.length - 1] === 'mast123' && tags.includes('gear201') && tags.indexOf('gear201') < tags.indexOf('strike200'), 'js/gear201.js is loaded, before js/strike200.js (the outermost wrapper of the fight), and js/mast123.js stays last');
  const rec = path.join(ROOT, 'story', 'Game Layer', 'Phase 201 - Every keeper\'s gear (record).md');
  const recText = fs.existsSync(rec) ? fs.readFileSync(rec, 'utf8') : '';
  const unrec = Object.values(M.WEAPON_DEFS).concat(Object.values(M.ARMOR_DEFS)).filter((d) => !recText.includes(d.name));
  check(recText && !unrec.length && /\[PROPOSED\]/.test(recText), 'the record names every piece' + (unrec.length ? ' (not: ' + unrec.slice(0, 3).map((d) => d.name).join(', ') + ')' : ''));
  const vol8 = fs.readFileSync(path.join(ROOT, 'story', 'World Bibles', 'Vol VIII - The Game Layer.md'), 'utf8');
  check(vol8.indexOf('#### Phase 201') > 0 && vol8.indexOf('#### Phase 201') < vol8.indexOf('#### Phase 199'), 'Vol VIII has the phase, just above Phase 199');

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'warning' && /gear201/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  // (Phase 205) the new fight is the default: a blow lands at the strike, after the wind-up. These checks read a blow's
  // result the moment it is thrown, and test the gear, not the timing (test/strike200.test.js does), so they keep the old fight
  await page.addInitScript(() => { try { localStorage.setItem('echoes-strike200-test', JSON.stringify({ on: false })); } catch (e) { /* none */ } });
  await page.goto(URL0 + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000 });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Gear Tester'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const choice = page.locator('#create-panel .list button').first(); if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');

  const r = await page.evaluate(() => {
    const out = {}, D = GEAR201, p = G.player;
    window.requestAnimationFrame = () => 0;
    const msgs = []; { const _m = msg; msg = function (t) { msgs.push(String(t)); return _m.apply(this, arguments); }; }
    let seed = 7; const _rand = Math.random; Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const CALL = D.CALLINGS, KS = Object.keys(D.KEEPERS);
    const wk = Object.keys(D.WEAPON_DEFS), ak = Object.keys(D.ARMOR_DEFS);
    // ---- every piece is in the game's tables, with its picture, its look and its set
    out.tables = wk.filter((k) => !(WEAPONS[k] && ITEMS['w_' + k] && ICONS.PIX['w_' + k] && ICONS.PIX['weapon:' + k])).concat(ak.filter((k) => !(ARMOR[k] && ITEMS[k] && ITEMS[k].armor && ICONS.PIX[k])));
    const all = GEARLOOK21.all(); out.looks = wk.filter((k) => !all.weapons.includes(k)).concat(ak.filter((k) => !(all.armor.includes(k) && GEARLOOK21.ARMOR[k].slot === ARMOR[k].slot)));
    out.sets = wk.concat(ak).filter((k) => !GEAR87.SET_OF[k]);
    out.fp = wk.filter((k) => !FP87.covers(k));
    out.icon = typeof ICONS.url === 'function' ? !!ICONS.url('a_p201_bellplate') && !!ICONS.url('w_p201_reed') : true;
    // the old pieces in the pairs are real, and under the limits too
    const dps = (w) => (w.dmg[0] + w.dmg[1]) / 2 / (w.speed || 1), CAP = { body: 7, head: 3, shield: 3, hands: 2, feet: 2, cape: 2 };
    out.oldOver = []; for (const id of D.OLD) { const w = WEAPONS[id], a = ARMOR[id]; if (!w && !a) out.oldOver.push(id + ' missing'); else if (w && dps(w) > 16) out.oldOver.push(id + ' ' + dps(w).toFixed(1)); else if (a && a.ar > CAP[a.slot]) out.oldOver.push(id + ' ' + a.ar); else if (D.OLD_NAMES[id] && (w || a).name !== D.OLD_NAMES[id]) out.oldOver.push(id + ' is ' + (w || a).name); }

    const c = Engine.cam; c.dir = 0; const mapNow = G.mapId, cls0 = p.cls;
    const room = () => { for (const e of G.ents) if (e.kind === 'enemy') e.dead = e.hidden = true; G.attack.t = 0; G.song.t = 0; };
    const foe = (type, dx, dy) => { const e = hydrate({ kind: 'enemy', type, x: c.x + dx, y: c.y + (dy || 0) }); e.state = 'chase'; G.ents.push(e); return e; };
    const hold = (id) => { if (!p.weapons.includes(id)) p.weapons.push(id); p.weapon = p.weapons.indexOf(id); G.attack.t = 0; G.song.t = 0; };
    const wear = (id) => { if (!G.has(id)) G.give(id); p.armor[ARMOR[id].slot] = id; };
    const strip = () => { for (const k in p.armor) delete p.armor[k]; };
    const hasW = (id) => p.weapons.includes(id) || G.has('w_' + id), hasIt = (id) => (WEAPONS[id] ? hasW(id) : G.has(id));
    const wipe = () => { p.weapons = ['hands']; p.weapon = 0; p.inv = p.inv.filter((x) => !/p201|p9\d_|p94_|p95_|p97_|p98_|p100_|p85_|p87_|p22_/.test(x.id)); strip(); };
    const REAL = {}; for (const k of KS) { REAL[k] = D.KEEPERS[k].where; D.KEEPERS[k].where = () => [Engine.cam.x, Engine.cam.y]; }
    const settle = (k) => { for (let i = 0; i < 14; i++) { D.st.giveT = 0; D.tick(0.5); } void k; };

    // ---- 1. each keeper, for each calling: nothing before the keeper is dealt with, the pair after, in its place, once
    out.give = []; out.before = []; out.once = []; out.elsewhere = [];
    for (const k of KS) for (const cid of CALL) {
      const K = D.KEEPERS[k]; p.cls = CLASSES.find((q) => q.id === cid); wipe();
      for (const kk of KS) { delete G.flags[D.KEEPERS[kk].flag]; delete G.flags[D.KEEPERS[kk].done]; }
      const pr = D.pairFor(k, cid), fresh = pr.filter((id) => D.WEAPON_DEFS[id] || D.ARMOR_DEFS[id]);
      G.mapId = K.maps[0]; settle(k); if (fresh.some(hasIt) || G.flags[K.flag]) out.before.push(k + '/' + cid);
      G.flags[K.done] = K.doneValue; G.mapId = mapNow; settle(k); if (fresh.some(hasIt) || G.flags[K.flag]) out.elsewhere.push(k + '/' + cid);
      G.mapId = K.maps[0]; msgs.length = 0; settle(k);
      if (!(fresh.every(hasIt) && G.flags[K.flag] === 1 && (!fresh.length || msgs.length))) out.give.push(k + '/' + cid);
      // the wrong calling's pieces are not given
      const other = D.pairFor(k, CALL[(CALL.indexOf(cid) + 1) % 6]).filter((id) => (D.WEAPON_DEFS[id] || D.ARMOR_DEFS[id]) && !pr.includes(id)); if (other.some(hasIt)) out.give.push(k + '/' + cid + ' got another calling\'s');
      const nW = p.weapons.length, nI = p.inv.reduce((s, x) => s + x.n, 0); wipe(); p.weapons = ['hands']; settle(k); if (p.weapons.length !== 1 || fresh.some(hasIt)) out.once.push(k + '/' + cid); void nW; void nI;
    }
    p.cls = cls0; G.mapId = mapNow; for (const kk of KS) { delete G.flags[D.KEEPERS[kk].flag]; delete G.flags[D.KEEPERS[kk].done]; } wipe();
    // a set piece the keeper does not drop itself (the Winchman's Cap) is given if you have none
    p.cls = CLASSES.find((q) => q.id === 'cantor'); G.flags.p94_kdrop = 1; G.mapId = 'p94_anchorage'; settle(); out.setPiece = G.has('a_p94_cap') && hasW('p201_hailer');
    p.cls = cls0; G.mapId = mapNow; delete G.flags.p94_kdrop; delete G.flags.p201_nineteen; wipe();
    // a keeper's own spot: away from it on the keeper's own map, nothing; at it, the pair. The Hiss on the real Long Common,
    // the Flint-Back in the real galleries
    for (const k of KS) D.KEEPERS[k].where = REAL[k];
    const home = [Engine.cam.x, Engine.cam.y];
    const there = (k, map) => { loadMap(map, { x: 3.5, y: 3.5, dir: 0 }); G.state = 'play'; const at = D.KEEPERS[k].where(); if (!at) return 'no spot'; const far = [at[0] + (at[0] > G.map.w / 2 ? -14 : 14), at[1]];
      G.flags[D.KEEPERS[k].done] = 3; delete G.flags[D.KEEPERS[k].flag]; Engine.cam.x = far[0]; Engine.cam.y = far[1]; settle(k); const early = G.flags[D.KEEPERS[k].flag] === 1;
      Engine.cam.x = at[0] + 1; Engine.cam.y = at[1] + 1; settle(k); const got = G.flags[D.KEEPERS[k].flag] === 1 && D.pairFor(k, p.cls.id).filter((id) => D.WEAPON_DEFS[id] || D.ARMOR_DEFS[id]).every(hasIt);
      delete G.flags[D.KEEPERS[k].done]; delete G.flags[D.KEEPERS[k].flag]; wipe(); return early ? 'given away from the spot' : got ? 'ok' : 'not given at the spot'; };
    out.spotHiss = there('hiss', 'p79_road_w'); out.spotFlint = there('flint', 'p85_antlerdeep'); out.spotQueen = there('queen', 'p83_stride');
    loadMap(mapNow, { x: home[0], y: home[1], dir: 0 }); G.state = 'play'; c.dir = 0; for (const k of KS) D.KEEPERS[k].where = () => [Engine.cam.x, Engine.cam.y];

    // ---- 2. an old save: keepers dealt with before this phase; loaded, the pieces come late, once
    G.flags.p98_ka = 1; G.flags.p86k_hiss = 3; delete G.flags.p201_flint; delete G.flags.p201_hiss;
    const snap = snapshotGame(); snap.mapId = mapNow;
    try { restoreGame(JSON.parse(JSON.stringify(snap))); out.loaded = true; } catch (e) { out.loaded = String(e && e.message); }
    { const el = document.querySelector('#p11c-recap'); if (el) el.remove(); G.state = 'play'; }
    const p2 = G.player, fl = D.pairFor('flint', p2.cls.id), hs = D.pairFor('hiss', p2.cls.id);
    const has2 = (id) => (WEAPONS[id] ? p2.weapons.includes(id) || G.has('w_' + id) : G.has(id));
    for (let i = 0; i < 14; i++) { D.st.giveT = 0; D.tick(0.5); }
    out.lateNotYet = !fl.filter((id) => D.WEAPON_DEFS[id] || D.ARMOR_DEFS[id]).some(has2);
    G.mapId = 'p85_galleries'; for (let i = 0; i < 14; i++) { D.st.giveT = 0; D.tick(0.5); }
    G.mapId = 'p79_road_w'; for (let i = 0; i < 14; i++) { D.st.giveT = 0; D.tick(0.5); }
    out.late = fl.concat(hs).filter((id) => D.WEAPON_DEFS[id] || D.ARMOR_DEFS[id]).every(has2) && G.flags.p201_flint === 1 && G.flags.p201_hiss === 1;
    const nw = p2.weapons.length; G.mapId = 'p85_galleries'; for (let i = 0; i < 14; i++) { D.st.giveT = 0; D.tick(0.5); } out.lateOnce = p2.weapons.length === nw;
    // saved again and loaded again: nothing more
    const snap2 = snapshotGame(); snap2.mapId = mapNow; restoreGame(JSON.parse(JSON.stringify(snap2))); { const el = document.querySelector('#p11c-recap'); if (el) el.remove(); G.state = 'play'; }
    const p3 = G.player; G.mapId = 'p85_galleries'; const nw3 = p3.weapons.length; for (let i = 0; i < 14; i++) { D.st.giveT = 0; D.tick(0.5); } out.lateSaved = p3.weapons.length === nw3 && nw3 === nw && G.flags.p201_flint === 1;
    G.mapId = mapNow;
    return out;
  });
  check(!r.tables.length && r.icon, 'every new piece is in the game\'s weapons, armour and items, with its ICONS.PIX picture' + (r.tables.length ? ' (not: ' + r.tables.slice(0, 4).join(', ') + ')' : ''));
  check(!r.looks.length, 'and every one has its own look in GEARLOOK21, in its own slot' + (r.looks.length ? ' (not: ' + r.looks.slice(0, 4).join(', ') + ')' : ''));
  check(!r.fp.length, 'every new weapon has a first-person painting' + (r.fp.length ? ' (not: ' + r.fp.slice(0, 4).join(', ') + ')' : ''));
  check(!r.sets.length, 'every new piece is in a set' + (r.sets.length ? ' (not: ' + r.sets.slice(0, 4).join(', ') + ')' : ''));
  check(!r.oldOver.length, 'the pieces the keepers already left are in the game under the same names, and under the limits too' + (r.oldOver.length ? ' (' + r.oldOver.join(', ') + ')' : ''));
  check(!r.before.length, 'nothing is given before a keeper is dealt with' + (r.before.length ? ' (' + r.before.slice(0, 3).join(', ') + ')' : ''));
  check(!r.elsewhere.length, 'nor anywhere but in the keeper\'s own place' + (r.elsewhere.length ? ' (' + r.elsewhere.slice(0, 3).join(', ') + ')' : ''));
  check(!r.give.length, 'each of the eleven keepers leaves its pair for each of the six callings, and says so' + (r.give.length ? ' (not: ' + r.give.slice(0, 4).join(', ') + ')' : ''));
  check(!r.once.length, 'each only once' + (r.once.length ? ' (again: ' + r.once.slice(0, 3).join(', ') + ')' : ''));
  check(r.setPiece, 'a set piece the keeper does not itself drop (the Winchman\'s Cap) comes with the pair');
  check(r.spotHiss === 'ok' && r.spotFlint === 'ok' && r.spotQueen === 'ok', 'a pair is given at the keeper\'s own spot and nowhere else on its map: the Hiss on the Long Common (' + r.spotHiss + '), the Flint-Back in the deep galleries (' + r.spotFlint + '), the Briar Queen on the Stride (' + r.spotQueen + ')');
  check(r.loaded === true && r.lateNotYet && r.late && r.lateOnce && r.lateSaved, 'an old save with keepers already beaten loads, and the pieces come late, in the keeper\'s place, once (' + [r.loaded, r.lateNotYet, r.late, r.lateOnce, r.lateSaved].join(',') + ')');

  // ---- 3. the gifts, one of each kind
  const g = await page.evaluate(() => {
    const out = {}, D = GEAR201, p = G.player;
    const msgs = []; { const _m = msg; msg = function (t) { msgs.push(String(t)); return _m.apply(this, arguments); }; }
    let seed = 11; Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const c = Engine.cam; c.dir = 0; p.attrs.Agility = 400; p.attrs.Luck = 0; p.hp = 1e6; p.hpMax = 1e6; p.voiceMax = 99;
    const room = () => { for (const e of G.ents) if (e.kind === 'enemy') e.dead = e.hidden = true; G.attack.t = 0; G.song.t = 0; D.st.deafT = 0; D.st.fireOffT = 0; };
    const foe = (type, dx, dy) => { const e = hydrate({ kind: 'enemy', type, x: c.x + dx, y: c.y + (dy || 0) }); e.state = 'chase'; e.hp = 5000; if (e.def.machine) e.def = Object.assign({}, e.def, { machine: null }); G.ents.push(e); return e; };   // (Phase 222: the Golem is a thing to hit here, over and over; its knee is test/machines222's)
    const hold = (id) => { if (!p.weapons.includes(id)) p.weapons.push(id); p.weapon = p.weapons.indexOf(id); G.attack.t = 0; G.song.t = 0; };
    const wear = (id) => { if (!G.has(id)) G.give(id); p.armor[ARMOR[id].slot] = id; };
    const strip = () => { for (const k in p.armor) delete p.armor[k]; };
    const swing = (id) => { hold(id); G.attack.t = 0; attack('blow'); };
    strip();
    // a sung weapon: a hum costs its Voice, lands, and inside a Quiet nothing comes back
    room(); p.voice = 30; const h = foe('hound', 1.2); swing('p201_tine'); out.hum = 30 - p.voice === 1 && h.hp < 5000;
    room(); foe('quiet', 2); p.voice = 30; msgs.length = 0; swing('p201_tine'); out.humQuiet = p.voice === 30 && msgs.includes(D.TX.humQuiet);
    room(); p.voice = 0.5; foe('hound', 1.2); swing('p201_tine'); out.humTorn = p.voice === 0.5 && msgs.includes(D.TX.humTorn);
    // the Rooting Tine mends; the Reed doubles the Root note's ward
    room(); p.voice = 30; p.hpMax = 100; p.hp = 50; foe('hound', 1.2); swing('p201_tine'); out.tine = p.hp === 52; p.hp = p.hpMax = 1e6;
    p.songs = Array.from(new Set([...(p.songs || []), 'tending', 'root'])); room(); hold('p201_reed'); p.voice = 30; G.rootWard = 0; castSong('root'); out.reed = G.rootWard === 24;
    hold('sword'); G.song.t = 0; p.voice = 30; G.rootWard = 0; castSong('root'); out.reedOff = G.rootWard === 12;
    // the Winch-Room Hailer: the Nineteen's kind in front stop; a hound does not; two Voice
    room(); hold('p201_hailer'); p.voice = 30; const v1 = foe('p96c_remnant', 3), hh = foe('hound', 4, 0.4); G.attack.t = 0; attack(); out.hailer = v1.stun >= 2.5 && !(hh.stun > 0) && p.voice === 28;
    // the Mist-Horn [PROPOSED]: hounds in front stop
    room(); hold('p201_misthorn'); p.voice = 30; const h3 = foe('hound', 3); G.attack.t = 0; attack(); out.misthorn = h3.stun >= 2.5;
    // the Cradle-Bell: a Legion core that hears her sing stands down for a breath
    room(); hold('p201_cradle'); const lg = foe('legionnaire', 3); p.voice = 30; G.song.t = 0; castSong('tending'); out.cradle = lg.stun >= 1.5;
    room(); hold('sword'); const lg2 = foe('legionnaire', 3); p.voice = 30; G.song.t = 0; castSong('tending'); out.cradleOff = !(lg2.stun > 0);
    // the Pure-Note Bowl holds glass-fire down; the Counting-Pipe turns aside what hunts by sound
    room(); out.fire0 = D.fireMul(); hold('p201_bowl'); p.voice = 30; foe('hound', 1.2); G.attack.t = 0; attack(); out.bowl = D.fireMul() === 0; D.st.fireOffT = 0;
    room(); out.deaf0 = D.deaf(); hold('p201_pipe'); p.voice = 30; const hi = foe('hound', 6); hi.state = 'investigate'; G.attack.t = 0; attack(); out.pipe = D.deaf() === true && hi.state === 'idle'; D.st.deafT = 0;
    // blows: staggers, knocks down, twice against the armoured, armour does not blunt, the nineteenth blow, the third blow
    room(); const a1 = foe('hound', 1.0); swing('p201_tallytine'); out.stagger = a1.stun >= 0.7;
    room(); const a2 = foe('hound', 1.3); swing('p201_spanner'); out.knock = a2.stun >= 1.5;
    // twice against the armoured, in all: the same blow (the same seed) on a foe that is not armoured is the measure
    const blow = (type, id, unaware) => { room(); const e = foe(type, 1.2); if (unaware) { e.state = 'idle'; e.gaze = 0; } seed = 99; swing(id); return 5000 - e.hp; };
    const plainB = blow('legionnaire', 'p201_crownmaul'), armB = blow('golem', 'p201_crownmaul'), backB = blow('golem', 'p201_crownmaul', true), game15 = Math.floor(plainB * 1.5);
    out.armN = [plainB, armB, backB]; out.arm2 = plainB > 0 && Math.abs(armB - 2 * plainB) <= 1 && armB < 2.5 * plainB;
    // and nothing of the gear's rides on the game's blow from behind: three times the game's own blow, plus the gift once
    out.armBehind = backB >= 3 * game15 && backB - 3 * game15 <= Math.round(game15 / 3) + 1;
    out.linkBehind = (() => { room(); const e = foe('golem', 1.2); let last = 0; for (let i = 1; i <= 19; i++) { e.state = i === 19 ? 'idle' : 'chase'; e.gaze = 0; const h0 = e.hp, b0 = D.stats.bonus; seed = 31; swing('p201_link'); last = [h0 - e.hp, D.stats.bonus - b0]; } return last[1] > 0 && last[1] * 3 <= last[0] - last[1] + 3; })();
    room(); const a4 = foe('golem', 1.2); D.stats.bonus = 0; swing('p201_fblade'); out.unblunt = D.stats.bonus === 3;
    room(); const a5 = foe('golem', 1.2); let dbl = 0; for (let i = 1; i <= 19; i++) { const b = D.stats.bonus; swing('p201_link'); if (D.stats.bonus > b) dbl = i; } out.nineteenth = dbl === 19; void a5;
    room(); foe('golem', 1.2); let third = []; for (let i = 1; i <= 6; i++) { const b = D.stats.bonus; swing('p201_tallyknife'); if (D.stats.bonus > b) third.push(i); } out.third = third.join() === '3,6';
    room(); const a6 = foe('p96c_remnant', 1.2); D.stats.bonus = 0; swing('p201_cutter'); out.volt = D.stats.bonus > 0; void a6;
    room(); const a7 = foe('hound', 1.8); swing('p201_gaff'); out.gaff = Math.hypot(a7.x - c.x, a7.y - c.y) < 1.75;
    room(); D.st.burning.length = 0; const a8 = foe('golem', 3); p.pellets = 9; swing('p201_censerlock'); swing('p201_censerlock'); swing('p201_censerlock'); const hp8 = a8.hp; for (let i = 0; i < 20; i++) D.tick(0.25); out.burn = hp8 - a8.hp === 2 && D.st.burning.length === 0;
    room(); const a9 = foe('hound', 1.2); swing('p201_clapper'); out.clapper = a9.stun >= 0.9;
    room(); const a10 = foe('golem', 1.2); msgs.length = 0; wear('a_p201_tallycoat'); swing('sword'); out.hurtSeen = msgs.some((m) => m === D.TX.hurt0 || m === D.TX.hurt1 || m === D.TX.hurt2 || m === D.TX.hurt3); strip(); void a10;
    // it hits more often: nine misses in ten become hits
    p.attrs.Agility = -150; let hitsPlain = 0, hitsSure = 0; room(); const t1 = foe('golem', 1.2);
    for (let i = 0; i < 200; i++) { const h0 = t1.hp; swing('sword'); if (t1.hp < h0) hitsPlain++; } for (let i = 0; i < 200; i++) { const h0 = t1.hp; swing('p201_flail'); if (t1.hp < h0) hitsSure++; }
    out.sure = hitsSure > hitsPlain + 10; out.sureAgi = p.attrs.Agility === -150; p.attrs.Agility = 400;
    // the Copper Magazine Pistol may be fired in a magazine
    out.copperDef = WEAPONS.p201_copper.ranged === true && WEAPONS.p201_copper.type === 'shot';
    // armour: noise, Songs, fire, falls, the still, the Cacophony's bites, voltage, blasts
    room(); strip(); hold('sword'); G.noise = 0; p.voice = 30; castSong('tending'); const loud = G.noise; wear('a_p201_muffler'); G.noise = 0; p.voice = 30; G.song.t = 0; castSong('tending'); out.muffler = loud > 0 && Math.abs(G.noise - loud * 2 / 3) < 0.01; strip();
    G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, true); const run = G.noise; wear('a_p201_hideboots'); G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, true); out.runQuiet = G.noise < run - 0.5; strip();
    const mp = G.mapId; G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, false); const walk = G.noise; wear('a_p201_plankboots'); G.mapId = 'p92_tiers'; G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, false); out.plank = G.noise < walk - 0.5; G.mapId = mp; G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, false); out.plankElsewhere = G.noise > 1.5; strip();
    out.fireMul = [D.fireMul()]; wear('a_p201_smock'); out.fireMul.push(D.fireMul()); strip(); hold('sword'); wear('a_p201_pavise'); D.st.still = 1; out.fireMul.push(D.fireMul()); D.st.still = 0; out.fireMul.push(D.fireMul()); strip();
    wear('a_p201_smock'); let hp = p.hp; damagePlayer(10, 'A gout of fire'); out.fireHit = p.hp === hp - 5; hp = p.hp; damagePlayer(10, 'A blow'); out.fireNot = p.hp === hp - 10; strip();
    wear('a_p201_haulleathers'); D.st.still = 1; hp = p.hp; damagePlayer(9, 'A blow'); out.still = p.hp === hp - 6; D.st.still = 0; hp = p.hp; damagePlayer(9, 'A blow'); out.stillMoving = p.hp === hp - 9; strip();
    // the Cacophony's bites through the Shell Buckler; voltage through the Grounding Robe: the game's own enemy turn
    const bite = (type, id) => { room(); strip(); hold('sword'); p.glassed = false; G.rootWard = 0; p.attrs.Agility = 0; if (id) wear(id); const e = foe(type, 0.8); let lost = 0; for (let i = 0; i < 400; i++) { const h0 = p.hp; e.cool = 0; e.stun = 0; enemyUpdate(e, 0.016); lost += h0 - p.hp; } return lost; };
    seed = 5; const b0 = bite('hound', null); seed = 5; const b1 = bite('hound', 'a_p201_shellbuckler'); out.caco = b1 < b0 * 0.8 && b1 > b0 * 0.5; out.cacoN = [b0, b1];
    seed = 5; const v0 = bite('p94_nineteen', null); seed = 5; const v2 = bite('p94_nineteen', 'a_p201_grounding'); out.voltHalf = v0 > 0 && v2 < v0 * 0.7; out.voltN = [v0, v2];
    // the Stray's Bell-Plate rings [PROPOSED]: the Cacophony near you loses a breath when a blow lands on it
    room(); strip(); wear('a_p201_bellplate'); const r1 = foe('hound', 2); damagePlayer(4, 'A blow'); out.ring = r1.stun >= 0.4; strip();
    // the Engine-Man's Gauntlet: the hand-press cannot lock the glass arm
    room(); strip(); p.glassed = true; G.glassLock = 0; wear('a_p201_engauntlet'); const pr = foe('proctor', 0.8); for (let i = 0; i < 300; i++) { pr.cool = 0; pr.stun = 0; enemyUpdate(pr, 0.016); } out.press = G.glassLock === 0; strip();
    room(); G.glassLock = 0; const pr2 = foe('proctor', 0.8); for (let i = 0; i < 300 && !(G.glassLock > 0); i++) { pr2.cool = 0; pr2.stun = 0; enemyUpdate(pr2, 0.016); } out.pressPlain = G.glassLock > 0; G.glassLock = 0; p.attrs.Agility = 400;
    // the Moth-Wing Hood: Hush-moths do not come
    const rest = (type, dx, stun, free) => { room(); const e = foe(type, dx); e.state = 'idle'; e.gaze = Math.PI; e.guard = !free; e.homeX = e.x + 99; e.homeY = e.y; e.stun = stun || 0; G.noise = 1; for (let i = 0; i < 30; i++) { G.noise = 1; enemyUpdate(e, 0.05); } return e; };
    const fx0 = UPG.weatherFx; UPG.weatherFx = null;
    strip(); wear('a_p201_mothhood'); const mo = rest('hushmoth', 3); out.moth = mo.state === 'idle'; const moS = rest('hushmoth', 3, 0.6); out.mothStep = !(moS.stun > 0); strip();
    out.mothPlain = rest('hushmoth', 3).state === 'chase';
    // the black coats: under a roof or by night a foe at rest sees you a yard less far (four, not five); by day in the open, as before
    const tod0 = G.tod, od0 = G.map.outdoor; G.map.outdoor = true; G.tod = 0.02; out.shadePlain = rest('golem', 4.5, 0, true).state === 'chase';
    wear('a_p201_blackcoat'); out.shade = rest('golem', 4.5, 0, true).state === 'idle' && rest('golem', 3.5, 0, true).state === 'chase'; out.shadeStep = !(rest('golem', 4.5, 0.6, true).stun > 0);
    G.tod = 0.5; out.shadeDay = rest('golem', 4.5, 0, true).state === 'chase'; strip(); G.tod = tod0; G.map.outdoor = od0; out.fxBack = UPG.weatherFx === null; UPG.weatherFx = fx0;
    // the Chalk-Whitened Habit: the Hush leans in half as fast; the Lamp-Keeper's Apron: the lamp burns twice as long
    room(); strip(); const sip = G.map.siphoned; G.map.siphoned = true; G.noise = 0; G.stillT = 0; D.tick(0.1); for (let i = 0; i < 20; i++) { G.stillT += 0.1; D.tick(0.1); } const lean = G.stillT;
    wear('a_p201_chalkhabit'); G.stillT = 0; D.tick(0.1); for (let i = 0; i < 20; i++) { G.stillT += 0.1; D.tick(0.1); } out.hush = Math.abs(lean - 2) < 0.01 && Math.abs(G.stillT - 1) < 0.01; G.map.siphoned = sip; G.stillT = 0; strip();
    if (typeof ANTLER85 !== 'undefined') { const mp2 = G.mapId; G.mapId = ANTLER85.UP; wear('a_p201_lampapron'); ANTLER85.setOil(60); D.tick(0.1); for (let i = 0; i < 20; i++) { ANTLER85.setOil(ANTLER85.oil() - 0.5); D.tick(0.5); } out.lamp = Math.abs(ANTLER85.oil() - 55) < 0.01; G.mapId = mp2; strip(); } else out.lamp = false;
    // the Iron-Toed Boots: falls do half harm
    const drop = () => { room(); const x0 = c.x, y0 = c.y; p.hp = 5000; p.feet = (Number(p.feet) || 0) + 3; p.fallFrom = null; p.tumble = false; for (let i = 0; i < 240 && !(p.hp < 5000); i++) update(1 / 60); c.x = x0; c.y = y0; return 5000 - p.hp; };
    strip(); const fall0 = drop(); wear('a_p201_irontoes'); const fall1 = drop(); strip(); p.hp = 1e6; out.fall = [fall0, fall1]; out.fallOk = fall0 > 4 && Math.abs(fall1 - fall0 / 2) <= 1;
    // pieces that work through the places' own rules
    const sp = (n) => !!GEAR87.special(n);
    out.spec0 = ['afterglow', 'white', 'unheard', 'weight', 'water'].map(sp).join();
    wear('a_p201_mirrorcoat'); out.afterglow = sp('afterglow'); strip(); wear('a_p201_penance'); out.white = sp('white') && D.fireMul() === 0.5; strip(); wear('a_p201_linewalker'); out.unheard = sp('unheard'); strip();
    wear('a_p201_harnesscoat'); out.weight = sp('weight'); strip(); wear('a_p201_oilskins'); out.water = sp('water'); strip(); hold('p201_clothpole'); out.pole = sp('afterglow'); hold('sword');
    out.spec1 = ['afterglow', 'white', 'unheard', 'weight', 'water'].map(sp).join();
    // the Ledger Coat: Lockpicking +15 while it is worn, and not kept
    const lk0 = Number(p.skills.Lockpicking) || 15; const tol = () => { beginLockpick({}, 'p201_test_lock', 2, () => 0); const v = LOCKPICK ? LOCKPICK.tolerance : null; cancelLockpick(); delete G.flags.p201_test_lock; return v; };
    strip(); const tol0 = tol(); wear('a_p201_ledgercoat'); const tol1 = tol(); strip(); out.lockN = [tol0, tol1]; out.lock = tol0 > 0 && Math.abs((tol1 - tol0) - 15 * 0.12) < 0.001; out.lockOff = (Number(p.skills.Lockpicking) || 15) === lk0 && tol() === tol0;
    // the Lamp-Stem [PROPOSED] lights the lantern, as the Rift's Lantern-Pole does
    hold('p201_lampstem'); out.lantern = typeof GEAR114D !== 'undefined' && GEAR114D.poleLit() === true; hold('sword'); out.lanternOff = GEAR114D.poleLit() === false;
    // the Counter's Coat says how many are near, and where
    room(); strip(); wear('a_p201_counter'); foe('hound', 3); foe('hound', -3); msgs.length = 0; D.st.countT = 0; D.st.countN = -1; D.tick(0.1); out.count = msgs.some((m) => /2|two/i.test(m)); strip();
    // the Magazine-Book Coat: a Legion core says its name
    room(); wear('a_p201_bookcoat'); const core = foe('legionnaire', 2); core.name = 'Edda Marrow'; msgs.length = 0; D.tick(0.1); out.core = msgs.some((m) => m.includes('Edda Marrow')); strip();
    // the Shell Gauntlet: the glass arm's blows make half the noise
    if (WEAPONS.glass) { room(); p.glassed = true; G.glassLock = 0; hold('glass'); G.noise = 0; G.attack.t = 0; attack(); const n0 = G.noise; wear('a_p201_shellgaunt'); G.noise = 0; G.attack.t = 0; attack(); out.glassQuiet = n0 > 0 && Math.abs(G.noise - n0 / 2) < 0.01; strip(); } else out.glassQuiet = false;
    // ---- effects that had no check, each through the game's own function
    // the Powder-Grey Hood: Songs cost a third less Voice in the Rift, and the full price elsewhere
    room(); strip(); hold('sword'); p.voice = 30; G.song.t = 0; castSong('tending'); const cost0 = 30 - p.voice; wear('a_p201_powderhood'); p.voice = 30; G.song.t = 0; castSong('tending'); const costOut = 30 - p.voice;
    { const m0 = G.mapId; G.mapId = 'p100_halls'; p.voice = 30; G.song.t = 0; castSong('tending'); out.riftSong = cost0 > 0 && costOut === cost0 && Math.abs((30 - p.voice) - cost0 * 2 / 3) < 0.01; G.mapId = m0; } strip();
    // the Magazine Felts: your blows make half the noise
    const noiseOf = (id) => { room(); foe('golem', 1.2); hold(id); G.noise = 0; G.attack.t = 0; attack('blow'); return G.noise; };
    const nz0 = noiseOf('sword'); wear('a_p201_magfelts'); out.quietBlows = nz0 > 0 && Math.abs(noiseOf('sword') - nz0 / 2) < 0.01; strip();
    // the Black-Wrapped Blade: half its noise on the White Mile, its own noise elsewhere
    { const m0 = G.mapId, here = noiseOf('p201_wrapblade'); G.mapId = 'p97_mile'; out.mile = here > 0 && Math.abs(noiseOf('p201_wrapblade') - here / 2) < 0.01; G.mapId = m0; }
    // the Knapper's Leathers: a blow with flint staggers
    room(); strip(); const fl0 = foe('golem', 1.0); swing('p98_ridge'); wear('a_p201_knapper'); const fl1 = foe('golem', 1.0, 0.2); fl0.dead = fl0.hidden = true; swing('p98_ridge'); out.flint = !(fl0.stun > 0) && fl1.stun >= 0.7; strip();
    // the Censer on a Chain: what it strikes staggers and loses sight of you
    room(); const sm = foe('golem', 1.2); sm.state = 'chase'; swing('p201_censer'); out.smoke = sm.stun >= 0.7 && sm.state === 'idle';
    // the Turf-Iron: iron that static does not turn
    room(); foe('hound', 1.2); D.stats.bonus = 0; p.glassed = false; swing('p201_turfiron'); out.caco = D.stats.bonus > 0;
    room(); foe('golem', 1.2); D.stats.bonus = 0; swing('p201_turfiron'); out.cacoOnly = D.stats.bonus === 0;
    // the Lamp-Thorn Cuff: the glass arm hits more often
    if (WEAPONS.glass) { p.glassed = true; G.glassLock = 0; p.attrs.Agility = -150; room(); const tg = foe('golem', 1.0); let h0n = 0, h1n = 0; const g0 = p.glass;
      for (let i = 0; i < 200; i++) { const h0 = tg.hp; p.glass = 0; swing('glass'); if (tg.hp < h0) h0n++; } wear('a_p201_lampcuff'); for (let i = 0; i < 200; i++) { const h0 = tg.hp; p.glass = 0; swing('glass'); if (tg.hp < h0) h1n++; }
      out.glassSure = h1n > h0n + 10; out.glassSureN = [h0n, h1n]; p.attrs.Agility = 400; p.glass = g0; strip(); } else out.glassSure = false;
    // ---- the Combat switch on (Phase 200): a sung weapon spends its Voice at the strike, not at the click, and the gift comes once
    if (typeof STRIKE200 !== 'undefined') {
      room(); strip(); STRIKE200.reset(); STRIKE200.setOn(true); p.voice = 30; p.hpMax = 100; p.hp = 50; const sh = foe('legionnaire', 1.2); sh.stun = 9; hold('p201_tine'); attack('blow');
      const atClick = [30 - p.voice, p.hp, 5000 - sh.hp]; for (let i = 0; i < 60; i++) update(1 / 60);
      out.strikeSung = atClick.join() === '0,50,0' && 30 - p.voice > 0.5 && 30 - p.voice <= 1 && p.hp === 52 && sh.hp < 5000;   // (the Voice mends a little over the second the swing takes) out.strikeN = atClick.concat([30 - p.voice, p.hp, 5000 - sh.hp]);
      room(); STRIKE200.reset(); const sg = foe('golem', 1.2); sg.stun = 9; G.attack.t = 0; hold('p201_crownmaul'); D.stats.bonus = 0; attack('blow'); for (let i = 0; i < 90; i++) update(1 / 60);
      const lostS = 5000 - sg.hp; out.strikeArm = lostS > 0 && D.stats.bonus > 0 && Math.abs(D.stats.bonus - (lostS - D.stats.bonus) / 3) <= 1;
      STRIKE200.setOn(false); STRIKE200.reset(); p.hp = p.hpMax = 1e6; G.attack.t = 0;
    } else out.strikeSung = out.strikeArm = false;
    // with none of it held or worn, the game is as before
    room(); strip(); hold('sword'); G.noise = 0; addNoise(1); hp = p.hp; damagePlayer(7, 'A gout of fire');
    out.plain = G.noise === 1 && WEAPONS.sword.dmg.join() === '4,10' && p.hp === hp - 7 && D.fireMul() === 1 && D.deaf() === false && D.fallMul() === 1;
    return out;
  });
  check(g.hum && g.humQuiet && g.humTorn, 'a sung weapon: a hum costs its Voice and lands; inside a Quiet, or with no Voice, nothing is spent');
  check(g.tine, 'the Rooting Tine: each hum mends you a little');
  check(g.reed && g.reedOff, 'the Standing Note\'s Reed: the Root note\'s ward lasts twice as long while she holds it');
  check(g.hailer, 'the Winch-Room Hailer: the Remnant in front stops for three seconds; the hound beside it does not; two Voice');
  check(g.misthorn, 'the Mist-Horn [PROPOSED]: hounds in front stop');
  check(g.cradle && g.cradleOff, 'the Cradle-Bell: a Legion core that hears her sing stands down for a breath');
  check(g.fire0 === 1 && g.bowl, 'the Pure-Note Bowl: hummed, it holds glass-fire down');
  check(g.deaf0 === false && g.pipe, 'the Counting-Pipe: what hunts by sound is turned aside');
  check(g.stagger && g.knock && g.clapper, 'blows that stagger, knock down, and stop the Cacophony for a breath');
  check(g.arm2 && g.unblunt && g.volt, 'twice against the armoured, in all, by the real blow (' + g.armN + '); armour does not blunt the floorstone; the Tether-Cutter against things of voltage');
  check(g.armBehind && g.linkBehind, 'the game\'s blow from behind (three times) is not multiplied again by a piece\'s gift (' + g.armN + ')');
  check(g.nineteenth && g.third, 'the Notched Link\'s nineteenth blow and the Tally-Knife\'s third do double');
  check(g.gaff && g.burn && g.hurtSeen, 'the Gaff hooks a foe in; the Censer-Lock\'s shot burns a moment (three shots, one burn: two in all); the Tally-Coat shows how hurt a foe is');
  check(g.sure && g.sureAgi, 'the Chain-Link Flail hits more often, and leaves your Agility as it was');

  check(g.muffler && g.runQuiet && g.plank && g.plankElsewhere && g.glassQuiet, 'quiet pieces: Songs a third quieter, running no louder than walking, silent on the Tiers\' planks (and not elsewhere), the glass arm half as loud');
  check(g.fireMul.join() === '1,0.5,0,1' && g.fireHit && g.fireNot, 'fire: half in the Stoker\'s Smock, none behind the Pavise standing still, and a plain blow is a plain blow (' + g.fireMul.join() + ')');
  check(g.still && g.stillMoving, 'the Haul-Leathers: standing still, a third less harm; moving, all of it');
  check(g.caco && g.voltHalf, 'the Cacophony\'s bites do a third less through the Shell Buckler; voltage does half through the Grounding Robe (' + g.cacoN + '; ' + g.voltN + ')');
  check(g.ring, 'the Stray\'s Bell-Plate rings when a blow lands on it [PROPOSED]');
  check(g.press && g.pressPlain, 'the Engine-Man\'s Gauntlet: a proctor\'s hand-press cannot lock the glass arm');
  check(g.moth && g.mothPlain && g.mothStep, 'the Moth-Wing Hood: Hush-moths do not see you (' + [g.moth, g.mothPlain] + '), and a moth\'s own step is still taken (its stun runs down)');
  check(g.shadePlain && g.shade && g.shadeStep && g.shadeDay && g.fxBack, 'the Umbral Black Coat: by night a foe at rest sees you at four yards, not five; its step is still taken; by day it sees as before; the weather is left as it was (' + [g.shadePlain, g.shade, g.shadeStep, g.shadeDay, g.fxBack] + ')');
  check(g.hush && g.lamp, 'the Chalk-Whitened Habit: the Hush leans in half as fast; the Lamp-Keeper\'s Apron: the lamp burns twice as long');
  check(g.fallOk, 'the Iron-Toed Boots: the same real fall does half the harm (' + g.fall + ')');
  check(g.spec0 === 'false,false,false,false,false' && g.spec1 === g.spec0 && g.afterglow && g.white && g.unheard && g.weight && g.water && g.pole, 'the Mirror-Coat, the Penance-Robe, the Line-Walker\'s Blacks, the Harness Coat, the Oilskins and the Black-Cloth Pole work through their places\' own rules, and only while worn or held');
  check(g.lock && g.lockOff, 'the Ledger Coat: the game\'s own lock is easier by fifteen of skill while it is worn, and none of it is kept (' + g.lockN + ')');
  check(g.lantern && g.lanternOff, 'the Lamp-Stem [PROPOSED] lights your lantern while held');
  check(g.count && g.core, 'the Counter\'s Coat counts who is near; the Magazine-Book Coat hears a Legion core\'s name');
  check(g.riftSong, 'the Powder-Grey Hood: a Song costs a third less Voice in the Rift, and its full price elsewhere');
  check(g.quietBlows && g.mile, 'the Magazine Felts halve the noise of a blow; the Black-Wrapped Blade makes half its noise on the White Mile');
  check(g.flint && g.smoke, 'the Knapper\'s Leathers: a blow with flint staggers; the Censer on a Chain: what it strikes staggers and loses sight of you');
  check(g.caco && g.cacoOnly, 'the Turf-Iron cuts the Cacophony as well as anything, and has no gift against the rest');
  check(g.glassSure, 'the Lamp-Thorn Cuff: the glass arm hits more often (' + g.glassSureN + ')');
  check(g.strikeSung, 'Combat: New (Phase 200): a sung weapon spends its Voice and mends you at the strike, not at the click (' + g.strikeN + ')');
  check(g.strikeArm, 'and at the strike a maul\'s gift against the armoured is counted once');
  check(g.plain, 'with none of it held or worn, the game is as before');
  // ---- in the real places: Magazine Four, and the Amalgam's burst at Redoubt Zero
  const z = await page.evaluate(() => {
    const out = {}, D = GEAR201, p = G.player, R = RIFT100, c = Engine.cam;
    const msgs = []; { const _m = msg; msg = function (t) { msgs.push(String(t)); return _m.apply(this, arguments); }; }
    for (const k in p.armor) delete p.armor[k];
    const hold = (id) => { if (!p.weapons.includes(id)) p.weapons.push(id); p.weapon = p.weapons.indexOf(id); G.attack.t = 0; G.song.t = 0; };
    loadMap(R.HALLS, { x: (R.Q.mag[0] + R.Q.mag[2]) / 2 + 0.5, y: (R.Q.mag[1] + R.Q.mag[3]) / 2 + 0.5, dir: 0 }); G.state = 'play';
    p.pellets = 9; hold('pistol'); attack(); out.pistolRefused = p.pellets === 9;
    hold('p201_copper'); G.attack.t = 0; attack(); out.copperFired = p.pellets === 8 && WEAPONS.p201_copper.type === 'shot';
    // the Amalgam: stand in the open in reach and let one burst come, as test/redoubt114.test.js does
    const Z = REDOUBT114, burst = (coat) => {
      for (const k in p.armor) delete p.armor[k]; if (coat) { if (!G.has(coat)) G.give(coat); p.armor[ARMOR[coat].slot] = coat; }
      loadMap(Z.RZ, { x: 30.5, y: 17.5, dir: -Math.PI / 2 }); G.state = 'play'; p.hpMax = 100; p.hp = 100; Z.begin(); for (let t = 0; t < 9; t += 0.1) Z.tick(0.1);
      let hit = false; for (let t = 0; t < 12 && !hit; t += 0.1) { const st = Z.state().enc; c.x = st.x + 0.2; c.y = Math.min(20.5, st.y + 3.5); p.hp = 100; Z.tick(0.1); if (p.hp < 100) hit = true; }
      const lost = 100 - p.hp; try { Z.end && Z.end(); } catch (e) { /* */ } return lost; };
    out.burst0 = burst(null); out.burst1 = burst('a_p201_monkeycoat'); out.K = Z.K.HIT;
    return out;
  });
  check(z.pistolRefused && z.copperFired, 'in Magazine Four a pistol\'s shot is refused and the Copper Magazine Pistol fires');
  check(z.burst0 > 0 && Math.abs(z.burst0 - 100 * z.K) < 1 && Math.abs(z.burst1 - z.burst0 / 2) < 1, 'the Powder-Monkey\'s Coat: the Amalgam\'s real burst does half its harm (' + z.burst0.toFixed(1) + ', then ' + z.burst1.toFixed(1) + ')');
  check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
