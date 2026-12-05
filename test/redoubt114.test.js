// Phase 114c: Redoubt Zero, and the Null-Amalgam survived (js/redoubt114.js). Run:
//   PREVIEW_URL=http://127.0.0.1:8772 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/redoubt114.test.js
// The Kestrel's new mooring, the yard, the taverns and the guard-room, the stair and the top, the look, the keeper lived
// through (and not beaten: nothing can hurt it), the patch and its Discharge. Writes no player saves.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:8772';
let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };
const rev = (w) => w.split('').reverse().join('');
const WORDS = ['flehs', 'egdel', 'teksab', 'deredner', 'wolloh', 'swolloh', 'epor'].map(rev);
const FORBIDDEN = new RegExp('\\b(' + WORDS.join('|') + ')\\b', 'i');

(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'redoubt114.js'), 'utf8');
  check(!/Math\.random\s*\(/.test(src), 'nothing at the Redoubt is drawn or decided by chance (no Math.random call in the source)');
  const M = require('../js/redoubt114.js');
  check(M.TEXTS.length >= 75, 'the module owns its lines (' + M.TEXTS.length + ')');
  const tsv = fs.readFileSync(path.join(__dirname, '..', 'tools', 'i18n', 'p114-redoubt.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
  const en = new Set(tsv.map((l) => l[0])), missing = M.TEXTS.filter((t) => !en.has(t));
  check(!missing.length && tsv.every((l) => l.length === 2 && l[1].trim()), 'every line has its French' + (missing.length ? ': missing ' + missing.slice(0, 2).join(' | ') : ''));
  const frText = fs.readFileSync(path.join(__dirname, '..', 'locales', 'story', 'fr.json'), 'utf8'), frOf = new Map(tsv.map((l) => [l[0], l[1]]));
  const unmerged = M.TEXTS.filter((t) => !frText.includes(JSON.stringify((frOf.get(t) || '').trim()).slice(1, -1)));
  check(!unmerged.length, 'and it is merged into the game\'s story locale' + (unmerged.length ? ': ' + unmerged.slice(0, 2).join(' | ') : ''));
  const all = M.TEXTS.join(' \n ');
  check(!FORBIDDEN.test(all), 'nothing under the lip is named, and none of the words the Watch does not say where glass can hear');
  check(!/Kaelen|Lyra\b|Vesper|Sable\b|Vane\b|Drift-Kestrel|Vaelen|Justiciar/.test(all), 'nobody from the books\' company is named; the skyship men are only skyship men');
  check(!/Amalgam|causeway|rotation road/i.test(all), 'nobody at the Redoubt names what comes up over the lip, and there is no causeway and no rotation road (no book has them)');
  check(M.K.REACH === 27 && M.K.LIVE >= 60 && M.K.HIT > 0.25 && M.K.HIT < 0.5, 'its bursts reach forty metres (twenty-seven cells); a burst takes about a third of you; it stays a minute and more');

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'warning' && /redoubt114|edge114|refusal114|rift100|souls91|kestrel16/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.goto(URL0 + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000 });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Redoubt Tester'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const choice = page.locator('#create-panel .list button').first(); if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');

  const r = await page.evaluate(() => {
    const Z = REDOUBT114, TX = Z.TX, out = {};
    window.requestAnimationFrame = () => 0;
    const msgs = []; { const _m = msg; msg = function (t) { msgs.push(String(t)); return _m.apply(this, arguments); }; }
    const said = (t) => msgs.includes(t), clear = () => { msgs.length = 0; };
    const go = (id, x, y, dir) => { closeModal(); hide('#event'); hide('#death'); loadMap(id, { x, y, dir: dir || 0 }); G.state = 'play'; G.dead = false; G.player.hp = G.player.hpMax; G.fadeT = 0; G.player.feet = G.map.groundAt(x, y); clear(); };
    G.tod = 0.5; G.player.glassed = false; Z.reset();
    for (const k of ['p114z_k', 'p114z_door', 'p114z_patch', 'p114z_seen']) G.flags[k] = 0;
    const RM = G.maps[Z.RZ];
    out.built = !!RM && !!G.maps[Z.TAV] && !!G.maps[Z.GUARD];
    // ---- by air, as the book's crates came
    const far = KESTREL16.FAR.find((d) => d.id === Z.RZ); out.kestrel = !!far && far.name === TX.fly && far.landing().map === Z.RZ;
    // ---- getting about: from the mast to each door, round the Redoubt to the apron, on the ground
    const bfs = (m, from, to, ok) => { const seen = new Uint8Array(m.w * m.h), q = [from]; seen[from[1] * m.w + from[0]] = 1;
      for (let h = 0; h < q.length; h++) { const [x, y] = q[h]; if (x === to[0] && y === to[1]) return true; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * m.w + nx; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || seen[k] || !ok(nx, ny)) continue; seen[k] = 1; q.push([nx, ny]); } } return false; };
    const ground = (x, y) => !RM.isBlocked(x, y) && Math.abs(RM.groundAt(x + 0.5, y + 0.5)) < 0.3;
    const A = [Z.Z.arrive[0] | 0, Z.Z.arrive[1] | 0];
    out.reach = { tower: bfs(RM, A, [Z.Z.towerFront[0] | 0, Z.Z.towerFront[1] | 0], ground), tally: bfs(RM, A, [Z.Z.tallyDoor[0] - 1, Z.Z.tallyDoor[1]], ground), lead: bfs(RM, A, [Z.Z.leadDoor[0] - 1, Z.Z.leadDoor[1]], ground), apron: bfs(RM, A, [30, 10], ground), stair: bfs(RM, A, [Z.Z.stair[0], Z.Z.stair[3] + 1], ground) };
    // the stair: every step under a walker's step, up to the top
    { let ok = true, prev = 0; for (let j = Z.Z.stair[3]; j >= Z.Z.landing[1]; j--) { const g = RM.groundAt(Z.Z.stair[0] + 0.5, j + 0.5); if (g - prev > STEP_UP) ok = false; prev = g; } out.stairSteps = ok && Math.abs(prev - Z.C.H) < 0.01; }
    // ---- walk it: up the stair onto the top
    go(Z.RZ, Z.Z.stair[0] + 1.0, Z.Z.stair[3] + 1.6, -Math.PI / 2); const c = Engine.cam;
    for (let i = 0; i < 900 && c.y > Z.Z.landing[1] + 0.6; i++) { playerMove(c, 0, -0.05); G.player.feet = G.map.groundAt(c.x, c.y); }
    for (let i = 0; i < 300 && c.x < Z.C.x - 2; i++) { playerMove(c, 0.05, 0); G.player.feet = G.map.groundAt(c.x, c.y); }
    out.climbed = Math.abs(G.player.feet - Z.C.H) < 0.05 && Z.onTop(c.x, c.y);
    // ---- the people, and the doors
    out.people = ['p114z_serg', 'p114z_clerk'].every((id) => RM.entities.slice(0, RM.baseCount).some((e) => e && e.id === id)) && G.maps[Z.TAV].entities.some((e) => e && e.id === 'p114z_sutler');
    const door = RM.cells[Z.Z.towerDoor[1] * RM.w + Z.Z.towerDoor[0]]; out.doorLock = !!door && door.portal && door.portal.map === Z.GUARD && door.locked === 'p114z_door';
    go(Z.RZ, Z.Z.arrive[0], Z.Z.arrive[1], 0); Z.tick(0.05); out.doorOpen = G.flags.p114z_door === 1;
    out.lamps = Z.lamps().length === 2 && SOULS91.GROUPS.z && SOULS91.GROUPS.z.maps.includes(Z.RZ);
    // Standing Order Nine on the apron
    go(Z.RZ, 30.5, 10.5, -Math.PI / 2); RIFT100.talk(); for (let t = 0; t < 14; t += 0.1) RIFT100.tick(0.1); out.relieved = RIFT100.state().relieved; RIFT100.talk();
    // ---- the look: from the top, facing north, a few seconds
    let rnd = 0; const _r = Math.random; Math.random = function () { rnd++; return _r.apply(Math, arguments); };
    go(Z.RZ, Z.C.x, Z.C.y, -Math.PI / 2); G.player.feet = Z.C.H; Engine.cam.pitch = 0;
    const tod0 = G.tod; for (let t = 0; t < 4; t += 0.1) Z.tick(0.1);
    out.look = said(TX.lookGo) && said(TX.lookBack) && G.tod > tod0 + 0.2 / 24 && Engine.cam.pitch < -20;
    { const [x0, y0, x1, y1] = Z.Z.look; let gone = 0; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (RM.ensureLvls()[j * RM.w + i] < -10) gone++; out.lookTiles = gone === (x1 - x0 + 1) * (y1 - y0 + 1); }
    // ---- the keeper begins: the bell, the door barred with you outside
    out.bell = said(TX.bell) && Z.state().enc.stage === 1 && G.flags.p114z_door === 0;
    out.peopleIn = RM.entities.filter((e) => e && e._p114zYard).every((e) => e.hidden);
    // nothing can hurt it: it is not a foe
    const am = G.ents.find((e) => e && e._p114z === 'amalgam'); out.notFoe = !!am && am.kind === 'deco' && !am.hp && !am.def;
    // it rises, and walks for you; stand in the open on the apron and a burst finds you
    go(Z.RZ, 30.5, 17.5, -Math.PI / 2); G.player.hpMax = 100; G.player.hp = 100; Z.begin();
    for (let t = 0; t < 9; t += 0.1) Z.tick(0.1);
    out.risen = Z.state().enc.stage === 3 && !am.hidden && said(TX.rise);
    // keep it off you: hold the player still in the open, in reach, and let one burst come
    let hp0 = G.player.hp, hit = false; for (let t = 0; t < 8 && !hit; t += 0.1) { const st = Z.state().enc; Engine.cam.x = st.x + 0.2; Engine.cam.y = Math.min(20.5, st.y + 3.5); Z.tick(0.1); if (G.player.hp < hp0) hit = true; }
    out.hit = hit && said(TX.burstHit) && Math.abs((hp0 - G.player.hp) - 100 * Z.K.HIT) < 1;
    out.warned = said(TX.burstWarn);
    // and behind lead, the burst breaks on it
    { const st = Z.state().enc; const ex = st.x, ey = st.y; const mt = Z.Z.mantlets.map(([i, j]) => [i + 0.5, j + 0.5]).sort((a, b) => Math.hypot(a[0] - ex, a[1] - ey) - Math.hypot(b[0] - ex, b[1] - ey))[0];
      const dx = mt[0] - ex, dy = mt[1] - ey, d = Math.hypot(dx, dy), bx = mt[0] + dx / d * 1.1, by = mt[1] + dy / d * 1.1; out.coverExposed = Z.exposed(bx, by); out.openExposed = Z.exposed(ex + 3, ey); }
    // its weight: tiles stop being there where it walks
    out.ate = Z.state().eaten > 0;
    // live through it: keep out of its sight in the yard, behind the barracks, until it goes back
    G.player.hp = 100; let dead = false;
    for (let t = 0; t < 120 && Z.state().enc.stage; t += 0.1) { Engine.cam.x = 8.5; Engine.cam.y = 51.5; Z.tick(0.1); if (G.dead || G.player.hp <= 0) { dead = true; break; } }
    out.survived = !dead && G.flags.p114z_k === 1 && said(TX.sink) && said(TX.unbar) && G.flags.p114z_door === 1;
    out.peopleOut = RM.entities.filter((e) => e && e._p114zYard).every((e) => !e.hidden);
    const patch = G.ents.find((e) => e && e._p114z === 'patch'); out.patch = !!patch && !patch.hidden && G.flags.p114z_patch === 1 && patch.y < 6;
    Math.random = _r; out.rnd = rnd;
    // once survived, a look only loses time
    clear(); go(Z.RZ, Z.C.x, Z.C.y, -Math.PI / 2); G.player.feet = Z.C.H; Engine.cam.pitch = 0; for (let t = 0; t < 4; t += 0.1) Z.tick(0.1); out.lookAfter = said(TX.lookAgain) && Z.state().enc.stage === 0;
    // leaving, the apron is relaid
    go(Z.GUARD, 6.5, 6.9, 0); out.relaid = Z.state().eaten === 0 && RM.ensureLvls()[4 * RM.w + 30] === 0;
    // ---- the patch: carried to the Watch, and the Discharge
    go(Z.RZ, 30.5, 6.5, 0); const p2 = G.ents.find((e) => e && e._p114z === 'patch'); pickUp(p2); out.carried = G.has('v_p114z_patch') && G.flags.p114z_patch === 2;
    go(RIFT100.MAP, RIFT100.P.ward[0] - 1.5, RIFT100.P.ward[1], 0);
    const ward = G.ents.find((e) => e && e.id === 'p100_ward'); talk(ward); DLG.ent = DLG.ent || ward;
    out.topic = Object.prototype.hasOwnProperty.call(NPCS.p100_ward.topics, TX.tPatch);
    askTopic(TX.tPatch); out.discharged = !G.has('v_p114z_patch') && G.flags.p114z_patch === 3 && DLG.log.some((l) => l.t === TX.discharge) && DLG.log.some((l) => l.t === TX.silence);
    closeModal(); G.state = 'play'; talk(ward); out.topicGone = !Object.prototype.hasOwnProperty.call(NPCS.p100_ward.topics, TX.tPatch); closeModal(); G.state = 'play';
    // ---- dying out there: wake inside, the keeper gone back, the door open, the apron relaid
    for (const k of ['p114z_k', 'p114z_patch']) G.flags[k] = 0; go(Z.RZ, 30.5, 17.5, 0); Z.begin(); for (let t = 0; t < 9; t += 0.1) Z.tick(0.1);
    G.player.hp = 1; let died = false; for (let t = 0; t < 20 && !died; t += 0.1) { const st = Z.state().enc; Engine.cam.x = st.x + 0.2; Engine.cam.y = Math.min(20.5, st.y + 3.5); Z.tick(0.1); if (G.dead || G.player.hp <= 0) died = true; }
    hide('#death'); G.dead = false; go(Z.GUARD, 6.5, 6.9, 0);
    out.failReset = died && Z.state().enc.stage === 0 && G.flags.p114z_door === 1 && G.flags.p114z_k !== 1 && Z.state().eaten === 0;
    // ---- glass at the apron, and through the crates
    G.player.glassed = true; G.flags.p113_tbits = 0; G.flags.p114z_seen = 0; go(Z.RZ, 30.5, 12.5, 0); Z.tick(0.05); out.glass = said(TX.glass);
    go(Z.RZ, Z.Z.crates[0][0], Z.Z.crates[0][1] + 1.6, 0); Z.tick(0.05); out.crates = said(TX.crateGlass); G.player.glassed = false;
    // ---- cost
    go(Z.RZ, 30.5, 50, 0); const t0 = performance.now(); for (let i = 0; i < 2000; i++) Z.tick(0.016); out.tickMs = (performance.now() - t0) / 2000;
    return out;
  });
  check(r.built, 'Redoubt Zero, its taverns and its guard-room are built');
  check(r.kestrel, 'the Kestrel flies there, as the book\'s crates came');
  check(Object.values(r.reach).every(Boolean), 'on foot from the mast: the guard-room door, both taverns, the stair\'s foot, and round the Redoubt to the apron (' + JSON.stringify(r.reach) + ')');
  check(r.stairSteps && r.climbed, 'the outside stair climbs in steps a walker can take, onto the top');
  check(r.people && r.doorLock && r.doorOpen, 'the sergeant, the clerk and the sutler; the guard-room door is open, and is the one the keeper\'s bell bars');
  check(r.lamps, 'two talking-posts, a lamp group of the Redoubt\'s own');
  check(r.relieved, 'Standing Order Nine holds on the apron');
  check(r.look && r.lookTiles, 'from the top, facing the Maw: you forget you were looking, minutes are gone, your eyes are on your hands, and tiles are gone where you looked');
  check(r.bell && r.peopleIn, 'the look brings it: the bell, the door barred with you outside, the yard emptied');
  check(r.notFoe, 'it is not a foe: there is nothing to strike');
  check(r.risen, 'it comes up over the lip onto the apron');
  check(r.hit && r.warned, 'in the open within forty metres, a burst takes a third of you, after a warning hiss');
  check(r.coverExposed === false && r.openExposed === true, 'lead between you and it, and the burst breaks on it');
  check(r.ate, 'tiles stop being there where it walks');
  check(r.survived && r.peopleOut, 'lived through, out of its sight: it goes back over the lip, the door is unbarred, nobody says sorry');
  check(r.patch, 'and where it went over lies a rota-patch');
  check(r.rnd === 0, 'nothing in the look or the keeper is decided by chance (' + r.rnd + ' calls to Math.random)');
  check(r.lookAfter, 'afterwards a look only loses time');
  check(r.relaid, 'leaving, the apron is relaid');
  check(r.carried && r.topic && r.discharged && r.topicGone, 'the patch carried to General Ward: the Discharge, the name back, and three breaths of silence');
  check(r.failReset, 'dying out there: it goes back, the door is open, the apron is relaid, and it is still to be lived through');
  check(r.glass && r.crates, 'with a glass arm: silent on the apron; and the crates are voices');
  check(r.tickMs < 0.3, 'a tick at the Redoubt costs ' + r.tickMs.toFixed(4) + ' ms');
  check(!errors.length, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  await browser.close();
  console.log(fails ? 'FAILED ' + fails : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL exception: ' + e.message); process.exit(1); });
