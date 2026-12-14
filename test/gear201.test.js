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
  check(Object.keys(M.WEAPON_DEFS).length === 57 && Object.keys(M.ARMOR_DEFS).length === 52, 'fifty-seven new weapons and fifty-two new armour pieces (' + Object.keys(M.WEAPON_DEFS).length + ', ' + Object.keys(M.ARMOR_DEFS).length + ')');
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
  check(M.ARMOR_DEFS.a_p201_bellplate && M.ARMOR_DEFS.a_p201_bellplate.ar === 7, 'the Stray\'s Bell-Plate is armour 7, not 12');
  // the road keepers' pieces had no drawings: every one is marked [PROPOSED]
  const roadNew = []; for (const k of ROADS) for (const c of CALL) for (const id of M.pairFor(k, c)) if (M.WEAPON_DEFS[id] || M.ARMOR_DEFS[id]) roadNew.push(id);
  check(roadNew.length === 40 && roadNew.every((id) => M.PROPOSED.includes(id)), 'the road keepers\' forty new pieces are all marked [PROPOSED] (' + roadNew.length + ')');
  check(!/Math\.random/.test(src.replace(/\/\/[^\n]*/g, '')), 'nothing is left to chance: no Math.random in the module');
  let thin = []; for (const id of Object.keys(M.WEAPON_DEFS).concat(Object.keys(M.ARMOR_DEFS))) { let g = null; try { g = M.grid(id); } catch (e) { g = null; } if (!g || g.filter(Boolean).length < 80) thin.push(id); }
  check(!thin.length, 'every new piece has its picture' + (thin.length ? ' (not: ' + thin.slice(0, 4).join(', ') + ')' : ''));
  const pics = new Set(Object.keys(M.WEAPON_DEFS).concat(Object.keys(M.ARMOR_DEFS)).map((id) => M.grid(id).join(',')));
  check(pics.size === 109, 'and no two pictures are the same (' + pics.size + ' of 109)');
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
  check(tags[tags.length - 1] === 'mast123' && tags[tags.length - 2] === 'gear201', 'js/gear201.js is loaded just before js/mast123.js, which stays last');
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
  check(r.loaded === true && r.lateNotYet && r.late && r.lateOnce && r.lateSaved, 'an old save with keepers already beaten loads, and the pieces come late, in the keeper\'s place, once (' + [r.loaded, r.lateNotYet, r.late, r.lateOnce, r.lateSaved].join(',') + ')');

  // ---- 3. the gifts, one of each kind
  const g = await page.evaluate(() => {
    const out = {}, D = GEAR201, p = G.player;
    const msgs = []; { const _m = msg; msg = function (t) { msgs.push(String(t)); return _m.apply(this, arguments); }; }
    let seed = 11; Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const c = Engine.cam; c.dir = 0; p.attrs.Agility = 400; p.attrs.Luck = 0; p.hp = 1e6; p.hpMax = 1e6; p.voiceMax = 99;
    const room = () => { for (const e of G.ents) if (e.kind === 'enemy') e.dead = e.hidden = true; G.attack.t = 0; G.song.t = 0; D.st.deafT = 0; D.st.fireOffT = 0; };
    const foe = (type, dx, dy) => { const e = hydrate({ kind: 'enemy', type, x: c.x + dx, y: c.y + (dy || 0) }); e.state = 'chase'; e.hp = 5000; G.ents.push(e); return e; };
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
    room(); const a3 = foe('golem', 1.2); D.stats.bonus = 0; swing('p201_crownmaul'); const lost = 5000 - a3.hp; out.arm2 = D.stats.bonus > 0 && D.stats.bonus * 2 === lost;
    room(); const a4 = foe('golem', 1.2); D.stats.bonus = 0; swing('p201_fblade'); out.unblunt = D.stats.bonus === 3;
    room(); const a5 = foe('golem', 1.2); let dbl = 0; for (let i = 1; i <= 19; i++) { const b = D.stats.bonus; swing('p201_link'); if (D.stats.bonus > b) dbl = i; } out.nineteenth = dbl === 19; void a5;
    room(); foe('golem', 1.2); let third = []; for (let i = 1; i <= 6; i++) { const b = D.stats.bonus; swing('p201_tallyknife'); if (D.stats.bonus > b) third.push(i); } out.third = third.join() === '3,6';
    room(); const a6 = foe('p96c_remnant', 1.2); D.stats.bonus = 0; swing('p201_cutter'); out.volt = D.stats.bonus > 0; void a6;
    room(); const a7 = foe('hound', 1.8); swing('p201_gaff'); out.gaff = Math.hypot(a7.x - c.x, a7.y - c.y) < 1.75;
    room(); const a8 = foe('hound', 3); p.pellets = 9; swing('p201_censerlock'); const hp8 = a8.hp; for (let i = 0; i < 12; i++) D.tick(0.25); out.burn = a8.hp < hp8;
    room(); const a9 = foe('hound', 1.2); swing('p201_clapper'); out.clapper = a9.stun >= 0.9;
    room(); const a10 = foe('golem', 1.2); msgs.length = 0; wear('a_p201_tallycoat'); swing('sword'); out.hurtSeen = msgs.some((m) => m === D.TX.hurt0 || m === D.TX.hurt1 || m === D.TX.hurt2 || m === D.TX.hurt3); strip(); void a10;
    // it hits more often: nine misses in ten become hits
    p.attrs.Agility = -150; let hitsPlain = 0, hitsSure = 0; room(); const t1 = foe('golem', 1.2);
    for (let i = 0; i < 200; i++) { const h0 = t1.hp; swing('sword'); if (t1.hp < h0) hitsPlain++; } for (let i = 0; i < 200; i++) { const h0 = t1.hp; swing('p201_flail'); if (t1.hp < h0) hitsSure++; }
    out.sure = hitsSure > hitsPlain + 10; out.sureAgi = p.attrs.Agility === -150; p.attrs.Agility = 400;
    // the Copper Magazine Pistol may be fired in a magazine
    out.copper = WEAPONS.p201_copper.ranged === true && WEAPONS.p201_copper.noSpark === true;
    // armour: noise, Songs, fire, falls, the still, the Cacophony's bites, voltage, blasts
    room(); strip(); hold('sword'); G.noise = 0; p.voice = 30; castSong('tending'); const loud = G.noise; wear('a_p201_muffler'); G.noise = 0; p.voice = 30; G.song.t = 0; castSong('tending'); out.muffler = loud > 0 && Math.abs(G.noise - loud * 2 / 3) < 0.01; strip();
    G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, true); const run = G.noise; wear('a_p201_hideboots'); G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, true); out.runQuiet = G.noise < run - 0.5; strip();
    const mp = G.mapId; G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, false); const walk = G.noise; wear('a_p201_plankboots'); G.mapId = 'p92_tiers'; G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, false); out.plank = G.noise < walk - 0.5; G.mapId = mp; G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, false); out.plankElsewhere = G.noise > 1.5; strip();
    out.fireMul = [D.fireMul()]; wear('a_p201_smock'); out.fireMul.push(D.fireMul()); strip(); hold('sword'); wear('a_p201_pavise'); D.st.still = 1; out.fireMul.push(D.fireMul()); D.st.still = 0; out.fireMul.push(D.fireMul()); strip();
    wear('a_p201_smock'); let hp = p.hp; damagePlayer(10, 'A gout of fire'); out.fireHit = p.hp === hp - 5; hp = p.hp; damagePlayer(10, 'A blow'); out.fireNot = p.hp === hp - 10; strip();
    wear('a_p201_haulleathers'); D.st.still = 1; hp = p.hp; damagePlayer(9, 'A blow'); out.still = p.hp === hp - 6; D.st.still = 0; hp = p.hp; damagePlayer(9, 'A blow'); out.stillMoving = p.hp === hp - 9; strip();
    wear('a_p201_monkeycoat'); hp = p.hp; damagePlayer(10, 'The blast'); out.blast = p.hp === hp - 5; strip();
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
    room(); strip(); wear('a_p201_mothhood'); const mo = foe('hushmoth', 2); mo.state = 'idle'; for (let i = 0; i < 60; i++) enemyUpdate(mo, 0.05); out.moth = mo.state === 'idle'; strip();
    const mo2 = foe('hushmoth', 2, 0.5); mo2.state = 'idle'; for (let i = 0; i < 60; i++) enemyUpdate(mo2, 0.05); out.mothPlain = mo2.state === 'chase';
    // the Chalk-Whitened Habit: the Hush leans in half as fast; the Lamp-Keeper's Apron: the lamp burns twice as long
    room(); strip(); const sip = G.map.siphoned; G.map.siphoned = true; G.noise = 0; G.stillT = 0; D.tick(0.1); for (let i = 0; i < 20; i++) { G.stillT += 0.1; D.tick(0.1); } const lean = G.stillT;
    wear('a_p201_chalkhabit'); G.stillT = 0; D.tick(0.1); for (let i = 0; i < 20; i++) { G.stillT += 0.1; D.tick(0.1); } out.hush = Math.abs(lean - 2) < 0.01 && Math.abs(G.stillT - 1) < 0.01; G.map.siphoned = sip; G.stillT = 0; strip();
    if (typeof ANTLER85 !== 'undefined') { const mp2 = G.mapId; G.mapId = ANTLER85.UP; wear('a_p201_lampapron'); ANTLER85.setOil(60); D.tick(0.1); for (let i = 0; i < 20; i++) { ANTLER85.setOil(ANTLER85.oil() - 0.5); D.tick(0.5); } out.lamp = Math.abs(ANTLER85.oil() - 55) < 0.01; G.mapId = mp2; strip(); } else out.lamp = false;
    // the Iron-Toed Boots: falls do half harm
    out.fall = [D.fallMul()]; wear('a_p201_irontoes'); out.fall.push(D.fallMul()); strip();
    // pieces that work through the places' own rules
    const sp = (n) => !!GEAR87.special(n);
    out.spec0 = ['afterglow', 'white', 'unheard', 'weight', 'water'].map(sp).join();
    wear('a_p201_mirrorcoat'); out.afterglow = sp('afterglow'); strip(); wear('a_p201_penance'); out.white = sp('white') && D.fireMul() === 0.5; strip(); wear('a_p201_linewalker'); out.unheard = sp('unheard'); strip();
    wear('a_p201_harnesscoat'); out.weight = sp('weight'); strip(); wear('a_p201_oilskins'); out.water = sp('water'); strip(); hold('p201_clothpole'); out.pole = sp('afterglow'); hold('sword');
    out.spec1 = ['afterglow', 'white', 'unheard', 'weight', 'water'].map(sp).join();
    // the Ledger Coat: Lockpicking +15 while it is worn, and not kept
    const lk0 = Number(p.skills.Lockpicking) || 15; wear('a_p201_ledgercoat'); out.lock = D.lockBonus() === 15; strip(); out.lockOff = D.lockBonus() === 0 && (Number(p.skills.Lockpicking) || 15) === lk0;
    // the Lamp-Stem [PROPOSED] lights the lantern, as the Rift's Lantern-Pole does
    hold('p201_lampstem'); out.lantern = typeof GEAR114D !== 'undefined' && GEAR114D.poleLit() === true; hold('sword'); out.lanternOff = GEAR114D.poleLit() === false;
    // the Counter's Coat says how many are near, and where
    room(); strip(); wear('a_p201_counter'); foe('hound', 3); foe('hound', -3); msgs.length = 0; D.st.countT = 0; D.st.countN = -1; D.tick(0.1); out.count = msgs.some((m) => /2|two/i.test(m)); strip();
    // the Magazine-Book Coat: a Legion core says its name
    room(); wear('a_p201_bookcoat'); const core = foe('legionnaire', 2); core.name = 'Edda Marrow'; msgs.length = 0; D.tick(0.1); out.core = msgs.some((m) => m.includes('Edda Marrow')); strip();
    // the Shell Gauntlet: the glass arm's blows make half the noise
    if (WEAPONS.glass) { room(); p.glassed = true; G.glassLock = 0; hold('glass'); G.noise = 0; G.attack.t = 0; attack(); const n0 = G.noise; wear('a_p201_shellgaunt'); G.noise = 0; G.attack.t = 0; attack(); out.glassQuiet = n0 > 0 && Math.abs(G.noise - n0 / 2) < 0.01; strip(); } else out.glassQuiet = false;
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
  check(g.arm2 && g.unblunt && g.volt, 'twice against the armoured; armour does not blunt the floorstone; the Tether-Cutter against things of voltage');
  check(g.nineteenth && g.third, 'the Notched Link\'s nineteenth blow and the Tally-Knife\'s third do double');
  check(g.gaff && g.burn && g.hurtSeen, 'the Gaff hooks a foe in; the Censer-Lock\'s shot burns a moment; the Tally-Coat shows how hurt a foe is');
  check(g.sure && g.sureAgi, 'the Chain-Link Flail hits more often, and leaves your Agility as it was');
  check(g.copper, 'the Copper Magazine Pistol strikes no spark');
  check(g.muffler && g.runQuiet && g.plank && g.plankElsewhere && g.glassQuiet, 'quiet pieces: Songs a third quieter, running no louder than walking, silent on the Tiers\' planks (and not elsewhere), the glass arm half as loud');
  check(g.fireMul.join() === '1,0.5,0,1' && g.fireHit && g.fireNot, 'fire: half in the Stoker\'s Smock, none behind the Pavise standing still, and a plain blow is a plain blow (' + g.fireMul.join() + ')');
  check(g.still && g.stillMoving && g.blast, 'the Haul-Leathers standing still; the Powder-Monkey\'s Coat in a blast');
  check(g.caco && g.voltHalf, 'the Cacophony\'s bites do a third less through the Shell Buckler; voltage does half through the Grounding Robe (' + g.cacoN + '; ' + g.voltN + ')');
  check(g.ring, 'the Stray\'s Bell-Plate rings when a blow lands on it [PROPOSED]');
  check(g.press && g.pressPlain, 'the Engine-Man\'s Gauntlet: a proctor\'s hand-press cannot lock the glass arm');
  check(g.moth && g.mothPlain, 'the Moth-Wing Hood: Hush-moths do not come');
  check(g.hush && g.lamp, 'the Chalk-Whitened Habit: the Hush leans in half as fast; the Lamp-Keeper\'s Apron: the lamp burns twice as long');
  check(g.fall.join() === '1,0.5', 'the Iron-Toed Boots: falls do half harm');
  check(g.spec0 === 'false,false,false,false,false' && g.spec1 === g.spec0 && g.afterglow && g.white && g.unheard && g.weight && g.water && g.pole, 'the Mirror-Coat, the Penance-Robe, the Line-Walker\'s Blacks, the Harness Coat, the Oilskins and the Black-Cloth Pole work through their places\' own rules, and only while worn or held');
  check(g.lock && g.lockOff, 'the Ledger Coat: Lockpicking +15 while it is worn');
  check(g.lantern && g.lanternOff, 'the Lamp-Stem [PROPOSED] lights your lantern while held');
  check(g.count && g.core, 'the Counter\'s Coat counts who is near; the Magazine-Book Coat hears a Legion core\'s name');
  check(g.plain, 'with none of it held or worn, the game is as before');
  check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
