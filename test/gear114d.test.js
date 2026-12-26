// Phase 114d: the Rift keepers' gear (js/gear114d.js). Run:
//   PREVIEW_URL=http://127.0.0.1:8777 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/gear114d.test.js
// Each keeper leaves a weapon and an armour piece for the calling being played; both keepers give a pair; the Cantor's two
// weapons are sung through; every piece's one gift works, and nothing else changes. Writes no player saves.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:8777';
let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };

(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'gear114d.js'), 'utf8');
  const M = require('../js/gear114d.js');
  check(Object.keys(M.WEAPON_DEFS).length === 12 && Object.keys(M.ARMOR_DEFS).length === 12, 'twelve weapons and twelve armour pieces');
  const ids = new Set(); let full = true;
  for (const k of ['edge', 'redoubt']) for (const c of M.CALLINGS) { const pr = M.pairFor(k, c); if (!pr || !M.WEAPON_DEFS[pr[0]] || !M.ARMOR_DEFS[pr[1]]) full = false; else { ids.add(pr[0]); ids.add(pr[1]); } }
  check(full && ids.size === 24, 'each keeper leaves a weapon and an armour piece for each of the six callings, no piece twice');
  check(M.pairFor('edge', 'cantor')[0] === 'p114g_jar' && M.pairFor('redoubt', 'cantor')[0] === 'p114g_bell' && M.WEAPON_DEFS.p114g_jar.sung && M.WEAPON_DEFS.p114g_bell.sung, 'the Cantor\'s two weapons are things she sings with (the Listening-Jar, the Bell-Mouth)');
  check(!/Math\.random\s*\(\s*\)\s*[<>]/.test(src.replace(/Math\.random\(\) < 1 \/ 3/, '')), 'nothing else is left to chance (only the breastplate\'s one-in-three)');
  for (const id of Object.keys(M.ART)) { const g = M.grid(id); if (g.filter(Boolean).length < 120) { check(false, 'the picture of ' + id + ' is drawn'); } }
  check(Object.keys(M.ART).length === 24, 'every piece has its picture');
  // the owner, 5 Dec: "although these weapons are good they cannot be the best ones in the game by a long shot"
  const dps = (w) => (w.dmg[0] + w.dmg[1]) / 2 / (w.speed || 1), CAP = { body: 7, head: 3, shield: 3, hands: 2, feet: 2 };
  const overW = Object.entries(M.WEAPON_DEFS).filter(([, w]) => dps(w) > 16).map(([k, w]) => k + ' ' + dps(w).toFixed(1));
  const overA = Object.entries(M.ARMOR_DEFS).filter(([, a]) => a.ar > CAP[a.slot]).map(([k, a]) => k + ' ' + a.ar);
  check(!overW.length && !overA.length && dps(M.BAYONET) <= 16, 'none of it is near the best in the game: no weapon over 16 damage a second (the best do 25 to 38), no body armour over 7 (the best is 13)' + (overW.length || overA.length ? ': ' + overW.concat(overA).join(', ') : ''));
  const tsv = fs.readFileSync(path.join(__dirname, '..', 'tools', 'i18n', 'p114-gear.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
  const en = new Set(tsv.map((l) => l[0])), missing = M.TEXTS.filter((t) => !en.has(t));
  check(!missing.length && tsv.every((l) => l.length === 2 && l[1].trim()), 'every line has its French' + (missing.length ? ': missing ' + missing.slice(0, 2).join(' | ') : ''));
  const frText = fs.readFileSync(path.join(__dirname, '..', 'locales', 'story', 'fr.json'), 'utf8');
  const frOf = new Map(tsv.map((l) => [l[0], l[1]])), unmerged = M.TEXTS.filter((t) => !/\{\d\}/.test(t) && !frText.includes(JSON.stringify((frOf.get(t) || '').trim()).slice(1, -1)));
  check(!unmerged.length, 'and it is merged into the game\'s story locale' + (unmerged.length ? ': ' + unmerged.slice(0, 2).join(' | ') : ''));

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'warning' && /gear114d/.test(m.text()) && !/^spatial chain failed/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.addInitScript(() => { try { if (localStorage.getItem('echoes-strike200-test') == null) localStorage.setItem('echoes-strike200-test', JSON.stringify({ on: false })); } catch (e) { /* none */ } });   // (Phase 205) this suite reads a blow the instant it is thrown, so it keeps the old fight; the new one, now the default, is test/strike200's
  await page.goto(URL0 + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000 });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Gear Tester'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const choice = page.locator('#create-panel .list button').first(); if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');

  const r = await page.evaluate(() => {
    const out = {}, D = GEAR114D, p = G.player;
    window.requestAnimationFrame = () => 0;
    const msgs = []; { const _m = msg; msg = function (t) { msgs.push(String(t)); return _m.apply(this, arguments); }; }
    let seed = 7; const _rand = Math.random; Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // every piece is in the game's tables, with its picture and its look
    const wk = Object.keys(D.WEAPON_DEFS), ak = Object.keys(D.ARMOR_DEFS);
    out.tables = wk.every((k) => WEAPONS[k] && ITEMS['w_' + k] && ICONS.PIX['w_' + k]) && ak.every((k) => ARMOR[k] && ITEMS[k] && ITEMS[k].armor && ICONS.PIX[k]);
    const all = GEARLOOK21.all(); out.looks = wk.every((k) => all.weapons.includes(k)) && ak.every((k) => all.armor.includes(k) && GEARLOOK21.ARMOR[k].slot === ARMOR[k].slot);
    out.icon = typeof ICONS.url === 'function' ? !!ICONS.url('a_p114g_penal') : true;
    // a clear patch of ground in Oakhaven, facing east
    const c = Engine.cam; c.dir = 0;
    const room = () => { for (const e of G.ents) if (e.kind === 'enemy') e.dead = e.hidden = true; G.attack.t = 0; G.song.t = 0; };
    const foe = (type, dx) => { const e = hydrate({ kind: 'enemy', type, x: c.x + dx, y: c.y }); e.state = 'chase'; G.ents.push(e); return e; };
    const hold = (id) => { if (!p.weapons.includes(id)) p.weapons.push(id); p.weapon = p.weapons.indexOf(id); G.attack.t = 0; G.song.t = 0; };
    const wear = (id) => { if (!G.has(id)) G.give(id); p.armor[ARMOR[id].slot] = id; };
    const strip = () => { for (const k in p.armor) delete p.armor[k]; };
    // 1. the gifts: the Edge's and the Redoubt's pairs, for the calling played
    const cls = p.cls.id, ePair = D.pairFor('edge', cls), rPair = D.pairFor('redoubt', cls);
    const mapNow = G.mapId; G.mapId = EDGE114.EDGE; G.flags.p114e_pegs = 7; D.st.giveT = 0; D.tick(0.1);
    out.edgeGot = p.weapons.includes(ePair[0]) && G.has(ePair[1]) && G.flags.p114g_e === 1;
    G.mapId = 'p114_redoubt'; G.flags.p114z_k = 1; for (let i = 0; i < 12; i++) { D.st.giveT = 0; D.tick(0.5); }
    out.redGot = p.weapons.includes(rPair[0]) && G.has(rPair[1]) && G.flags.p114g_r === 1;
    const n0 = p.weapons.length; D.st.giveT = 0; D.tick(0.5); out.once = p.weapons.length === n0;
    G.mapId = mapNow; out.gaveMsg = msgs.some((m) => /They are yours now/.test(m));
    // 2. the Listening-Jar: a hum costs a breath of Voice; Songs cost a third less; nothing comes back inside a Quiet
    room(); strip(); hold('p114g_jar'); p.voice = 30; const h = foe('hound', 1.2); h.hp = 40;
    attack('thrust'); out.jarCost = 30 - p.voice; out.jarHit = h.hp < 40;
    p.songs = Array.from(new Set([...(p.songs || []), 'tending'])); p.voice = 30; G.attack.t = 0; G.song.t = 0; castSong('tending'); out.tendCost = 30 - p.voice;
    hold('sword'); p.voice = 30; G.song.t = 0; castSong('tending'); out.tendPlain = 30 - p.voice;
    room(); hold('p114g_jar'); foe('quiet', 2); p.voice = 30; msgs.length = 0; attack('thrust'); out.jarQuiet = p.voice === 30 && msgs.includes(D.TX.jarQuiet);
    // 3. the Bell-Mouth: the Cacophony in front lose their song; a person is not harmed
    room(); hold('p114g_bell'); p.voice = 30; const h1 = foe('hound', 3), h2 = foe('hound', 5); h1.hp = h2.hp = 100; const g1 = foe('golem', 4); g1.hp = 100;
    attack(); out.bell = h1.stun >= 2.5 && h2.stun >= 2.5 && h1.hp < 100 && g1.hp === 100 && p.voice === 26;
    // 4. the Watch Carbine: a bayonet close to, no shot spent
    room(); hold('p114g_rcarbine'); p.pellets = 5; const s1 = foe('golem', 1.2); s1.hp = 200; attack(); out.bayonet = p.pellets === 5 && s1.hp < 200 && WEAPONS.p114g_rcarbine.ranged === true;
    // 5. the Peg-Driver: twice against the armoured; the Rammer knocks down; the Mallet staggers
    room(); hold('p114g_driver'); const a1 = foe('golem', 1.2); a1.hp = 500; D.stats.bonus = 0; attack(); out.driver = D.stats.bonus > 0;
    room(); hold('p114g_rammer'); const a2 = foe('hound', 1.5); a2.hp = 500; attack(); out.rammer = a2.stun >= 1.5;
    room(); hold('p114g_mallet'); const a3 = foe('hound', 1.0); a3.hp = 500; attack(); out.mallet = a3.stun >= 0.7;
    // 6. the Black-Tile Edge breaks the Cacophony without the glass climbing
    room(); hold('p114g_tile'); const a4 = foe('hound', 1.0); a4.hp = 500; const gl = p.glass; D.stats.bonus = 0; for (let i = 0; i < 6 && a4.hp === 500; i++) { G.attack.t = 0; attack(); } out.tile = D.stats.bonus > 0 && p.glass === gl;
    // 7. a Lead Brother's Hood: a Song makes half the noise
    room(); strip(); hold('sword'); G.noise = 0; p.voice = 30; G.song.t = 0; castSong('tending'); const loud = G.noise;
    wear('a_p114g_hood'); G.noise = 0; p.voice = 30; G.song.t = 0; castSong('tending'); out.hood = Math.abs(G.noise - loud / 2) < 0.01 && loud > 0;
    // 8. the Lead-Soled Boots: running is as quiet as walking
    strip(); G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, true); const run = G.noise;
    G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, false); const walk = G.noise;
    wear('a_p114g_boots'); G.noise = 0; for (let i = 0; i < 60; i++) updateNarrow(0.1, true, true); const runB = G.noise;
    out.boots = run > walk + 0.5 && runB < run && Math.abs(runB - (2.4 + armorNoise())) < 0.05;
    // 9. the Lead Mitten: the tideline climbs a third slower
    strip(); p.glassed = true; p.glass = 50; D.tick(0.01); p.glass = 53; D.tick(0.01); const bare = p.glass;
    wear('a_p114g_mitten'); p.glass = 50; D.tick(0.01); p.glass = 53; D.tick(0.01); out.mitten = bare === 53 && Math.abs(p.glass - 52) < 0.01;
    // 10. the Breastplate glances a shot in three; the Mantlet stops shot when you stand still; the Apron eases harm when still
    strip(); wear('a_p114g_plate'); p.hp = 1e6; p.hpMax = 1e6; let glance = 0; for (let i = 0; i < 300; i++) { const h0 = p.hp; damagePlayer(5, 'An outrider\'s bolt'); if (p.hp === h0) glance++; }
    out.plate = glance > 60 && glance < 140; const h0 = p.hp; damagePlayer(5, 'The Cacophony Hound'); out.plateMelee = p.hp === h0 - 5;
    strip(); hold('sword'); wear('a_p114g_mantlet'); D.st.still = 1; let hp = p.hp; damagePlayer(5, 'An outrider\'s bolt'); out.mantlet = p.hp === hp; D.st.still = 0; damagePlayer(5, 'An outrider\'s bolt'); out.mantletMoving = p.hp === hp - 5;
    strip(); wear('a_p114g_apron'); D.st.still = 1; hp = p.hp; damagePlayer(9, 'A blow'); out.apron = p.hp === hp - 6;
    // 11. the Crate-Bar levers a lock open, loudly; a trap's trigger is never levered
    strip(); hold('p114g_bar'); let opened = 0; G.noise = 0; const ok = beginLockpick({}, 'p114g_test_lock', 3, () => { opened++; });
     out.bar = ok === true && opened === 1 && G.flags.p114g_test_lock === true && G.noise >= 3.9; delete G.flags.p114g_test_lock;
    const trap = beginLockpick({ trapType: 'tripwire' }, 'p114g_test_trap', 2, () => { opened++; }); out.barTrap = opened === 1; if (typeof cancelLockpick === 'function') cancelLockpick(); void trap;
    // 12. the Lantern-Pole lights itself; the Penal Coat and the Ear-Cups and the Amalgam's white noise
    hold('p114g_pole'); out.pole = D.poleLit(); hold('sword'); out.poleOff = !D.poleLit();
    strip(); out.burst = [D.burstMul()]; wear('a_p114g_cups'); out.burst.push(D.burstMul()); strip(); wear('a_p114g_penal'); out.burst.push(D.burstMul()); strip();
    // 13. the Ear-Cups: a Drowned Hollow's scream does not carry
    G.noise = 0; drownedShriek({}); const scream = G.noise; wear('a_p114g_cups'); G.noise = 0; drownedShriek({}); out.cups = scream >= 2.9 && G.noise === 0; strip();
    // 14. the Store-Keeper's Coat: whose voice is in a bell
    room(); wear('a_p114g_qmcoat'); const bell = foe('legionnaire', 2); bell.name = 'Edda Marrow'; msgs.length = 0; D.tick(0.1); out.qm = msgs.some((m) => m.includes('Edda Marrow')); strip();
    // (Phase 220) a proctor has no bell, and so no voice for it to name
    room(); wear('a_p114g_qmcoat'); const man = foe('proctor', 2); man.name = 'Edda Marrow'; msgs.length = 0; D.tick(0.1); out.qm = out.qm && !msgs.some((m) => m.includes('Edda Marrow')); strip();
    // 15. with none of it held or worn, the game is as before
    room(); hold('sword'); const before = WEAPONS.sword.dmg.join(); G.noise = 0; addNoise(1); out.plainNoise = G.noise === 1 && before === '4,10';
    Math.random = _rand;
    return out;
  });
  check(r.tables && r.icon, 'every piece is in the game\'s weapons, armour and items, with its icon');
  check(r.looks, 'and every piece has its look on the paper doll (GEARLOOK21), in its own slot');
  check(r.edgeGot && r.redGot && r.once && r.gaveMsg, 'pegging the Edge\'s third well leaves the Edge\'s pair, surviving the Amalgam leaves the Redoubt\'s, and each only once');
  check(r.jarCost === 1 && r.jarHit, 'the Listening-Jar: a hum costs one Voice and lands');
  check(r.tendPlain > 0 && Math.abs(r.tendCost - r.tendPlain * 2 / 3) < 0.01, 'and while she holds it her Songs cost a third less (' + r.tendCost + ' for ' + r.tendPlain + ')');
  check(r.jarQuiet, 'and inside a Quiet nothing comes back, and no Voice is spent');
  check(r.bell, 'the Bell-Mouth: the Cacophony in front lose their song; the golem beside them is not harmed; four Voice spent');
  check(r.bayonet, 'the Watch Carbine thrusts with its bayonet close to, and spends no shot');
  check(r.driver && r.rammer && r.mallet, 'the Peg-Driver bites the armoured twice; the Rammer knocks down; the Mallet staggers');
  check(r.tile, 'the Black-Tile Edge breaks the Cacophony, and the glass does not climb for it');
  check(r.hood, 'a Lead Brother\'s Hood: a Song makes half the noise');
  check(r.boots, 'the Lead-Soled Boots: running is no louder than walking');
  check(r.mitten, 'the Lead Mitten: the tideline climbs a third slower');
  check(r.plate && r.plateMelee, 'the Dented Breastplate glances about one shot in three, and no blow');
  check(r.mantlet && r.mantletMoving, 'the Lead Mantlet stops shot when you stand still behind it, and not when you move');
  check(r.apron, 'the Kneeling Apron: standing still, a third less harm');
  check(r.bar && r.barTrap, 'the Crate-Bar levers a lock open, loudly, and never a trap\'s trigger');
  check(r.pole && r.poleOff, 'the Lantern-Pole lights itself while held');
  check(r.burst.join() === '1,0.5,0', 'the Amalgam\'s white noise: full, half under the Ear-Cups, none on the Penal Coat');
  check(r.cups, 'the Ear-Cups: a Drowned Hollow\'s scream does not give you away');
  check(r.qm, 'the Store-Keeper\'s Coat: whose voice is in a bell');
  check(r.plainNoise, 'with none of it held or worn, the game is as before');
  check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
