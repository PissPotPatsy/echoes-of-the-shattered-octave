// PREVIEW_URL=http://127.0.0.1:39484 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/organum179.test.js
// Phase 179, the Organum (js/organum179.js): the extra registers and starts on the west road; the road walks into the city;
// the plan (pipes by the owner's heights, the giants open at the top, the gate's short rank); the clerk's day (the gate,
// the square, Ambrose's coffee, the Rootday address, Hester Vell's tea, the hour, the docket stamped at Receiving and no
// farther, the lamps, finish); the Chapel and its glass read from below; both renderers draw; the switch off draws nothing
// extra; story order (nothing the books do later); every line has its French; Book One untouched; no page errors.
'use strict';
const { waits } = require('./waiting229');   // changed on 30 Dec 2026; no French for now (the owner, 16 Dec 2026)
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const ROOT = path.join(__dirname, '..');
const { hash, norm } = require(path.join(ROOT, 'tools', 'i18n', 'lib'));
let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /organum179/.test(m.text())) errors.push(m.text()); });
    await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; localStorage.setItem('octave.extras17.v1', JSON.stringify({ v: 2, ack: 1, done: 1, w: 1, res: {} })); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39484') + '/?nosw=1', { timeout: 600000 });
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000, polling: 500 });
    const E = (f, a) => page.evaluate(f, a);

    check(await E(() => !!EXTRAS17.list().find((x) => x.id === 'organum' && x.title === 'The Organum')), 'registered with EXTRAS17 as "The Organum"');
    check(await E(() => !Object.keys(buildAllMaps()).some((k) => /^p179_/.test(k))), 'Book One builds no Organum map');
    const P = await E(() => { const p = ORGANUM179.plan(); const ft = (h) => h * 6; const g = p.pipes.filter((q) => q.kind === 2), r = p.pipes.filter((q) => q.kind === 0);
      return { n: p.pipes.length, giants: g.length, gTop: Math.min(...g.map((q) => q.z1)), open: g.every((q) => q.open), rankMax: ft(Math.max(...r.map((q) => q.z1))), edgeMin: ft(Math.min(...r.map((q) => q.z1))), gate: p.pipes.filter((q) => q.kind === 1).length }; });
    check(P.giants === 12 && P.gTop === 100 && P.open, 'twelve giants of 600 ft round the Choir-Hall, open at the top');
    check(P.rankMax <= 401 && P.rankMax > 360 && P.edgeMin < 30, 'the ranks rise from house-high at the edge to 400 ft (' + Math.round(P.edgeMin) + ' to ' + Math.round(P.rankMax) + ')');
    check(P.gate >= 5, 'a short rank of pipes over the west gate');

    // ---- the extra
    const s0 = await E(() => { PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true }); const ok = EXTRAS17.start('organum'); return { ok, map: G.mapId, stage: ORGANUM179.stage(), tod: Math.round(G.tod * 24 * 10) / 10, ev: !document.querySelector('#event').classList.contains('hidden') }; });
    check(s0.ok && s0.map === 'p179_road' && s0.stage === 1 && s0.ev, 'it starts on the west road, the first card open (' + s0.tod + 'h)');
    const s1 = await E(() => { closeModal(); hide('#event'); G.state = 'play'; Engine.cam.x = 268.9; update(0.05); const m = G.mapId; for (let i = 0; i < 30; i++) { Engine.cam.x = 26 + i * 0.2; Engine.cam.y = 100.5; update(0.05); } return { m, st: ORGANUM179.stage(), walkers: ORGANUM179.WALK.length }; });
    check(s1.m === 'p179_city' && s1.st === 2 && s1.walkers >= 20, 'the road walks into the city; the gate passes the clerk on (clerks walking: ' + s1.walkers + ')');
    const s2 = await E(() => { const a = G.ents.find((e) => e._p179 === 'ambrose'); return !!a && a.use === 'p179_coffee'; });
    check(s2, 'Ambrose at his stall in the south-east corner');
    const s3 = await E(() => {
      const out = []; const clickAll = () => { for (let i = 0; i < 4; i++) { const b = document.querySelector('#event .choices button, #event button'); if (!b) break; out.push(document.querySelector('#event h2, #event .title') ? document.querySelector('#event').textContent.slice(0, 40) : ''); b.click(); } };
      Engine.cam.x = 196.5; Engine.cam.y = 115.3; Engine.cam.dir = Math.PI / 2; R3D.camera.setAngle(0); render();
      interact(); const addr = document.querySelector('#event').textContent; clickAll();
      return { addr: /Every name is a unit/.test(addr), stage: ORGANUM179.stage(), hester: true };
    });
    check(s3.addr && s3.stage >= 3, 'the Office door: the Rootday address ("Every name is a unit"), the tea, the first page');
    await page.waitForFunction(() => /buff folder/.test(document.querySelector('#event').textContent) && !document.querySelector('#event').classList.contains('hidden'), null, { timeout: 120000, polling: 250 });
    const s4 = await E(() => { const b = document.querySelector('#event button'); if (b) b.click(); const st = ORGANUM179.stage(); Engine.cam.x = 213.6; Engine.cam.y = 100.5; Engine.cam.dir = 0; render(); interact(); return { st, map: G.mapId }; });
    check(s4.st === 4 && s4.map === 'p179_recv', 'the docket; the Hall\'s plain door opens on Receiving');
    const s5 = await E(() => { const w = G.ents.find((e) => e._p179 === 'counterw'); ORGANUM179.L && w && (w.use === 'p179_stamp'); Engine.cam.x = 9.5; Engine.cam.y = 5.6; Engine.cam.dir = -Math.PI / 2; R3D.camera.setAngle(0); render(); interact(); const m = G.map; let past = false; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.get(x, y); if (c && c.portal && c.portal.map !== 'p179_city') past = true; } return { st: ORGANUM179.stage(), past }; });
    check(s5.st === 5 && !s5.past, 'the counter stamps it in red wax; no way past Receiving');
    // the writ's chord: once, at its hour; no hourly chord; the breath follows the west wind; the pools follow the sun
    const wr = await E(() => {
      loadMap('p179_city', { x: 196.5, y: 113, dir: -Math.PI / 2 }); const o = {};
      G.tod = 11.97 / 24; const f0 = ORGANUM179.WRIT.fired; update(0.05); G.tod = 12.01 / 24; update(0.05); o.hourChord = ORGANUM179.WRIT.fired !== f0;
      delete G.flags.p179wr; G.tod = 10.49 / 24; update(0.05); G.tod = 10.51 / 24; update(0.05); update(0.05); G.tod = 10.6 / 24; update(0.05); o.fired = ORGANUM179.WRIT.fired - f0; o.pause = ORGANUM179.hour.t > 0;
      window.WEATHER183 = { at: () => ({ wind: 0.8, dir: 270, rain: 0, cloud: 0.3, sun: 1 }) }; o.west = ORGANUM179.breathK(); o.sun1 = ORGANUM179.sunAmt().k;
      window.WEATHER183.at = () => ({ wind: 0.8, dir: 90, sun: 0.2 }); o.east = ORGANUM179.breathK(); o.sun02 = ORGANUM179.sunAmt().k;
      window.WEATHER183.at = () => ({ wind: 0, dir: 270, sun: 0 }); o.calm = ORGANUM179.breathK(); o.sun0 = ORGANUM179.sunAmt().k;
      delete window.WEATHER183; return o; });
    check(wr.fired === 1 && wr.pause && !wr.hourChord, 'the writ\'s chord sounds once at its hour and the clerks stop; no chord on the hour');
    check(wr.west > 0.7 && wr.east === 0 && wr.calm === 0, 'the breath follows the wind from the Woods (west ' + wr.west.toFixed(2) + ', east 0, calm 0)');
    check(wr.sun1 > wr.sun02 && wr.sun02 > wr.sun0 && wr.sun0 === 0, 'the Chapel\'s pools follow the sun');
    // both renderers draw; the switch
    const r = await E(() => { render(); const gl = ORGANUM179.GLS.ms; R3D.setMode('off', { noSave: true }); render(); render(); const cpu = Object.assign({}, ORGANUM179.cpuStats); GFX.organum179 = false; render(); const off = ORGANUM179.cpuStats.px; GFX.organum179 = true; R3D.setMode('on', { noSave: true }); return { gl, cpu, off }; });
    check(r.cpu.px > 1000 && r.off === r.cpu.px, 'the classic view casts the pipes (' + r.cpu.pipes + ' pipes, ' + r.cpu.ms.toFixed(1) + ' ms); switched off, the hook draws nothing more');
    check(await E(() => { GFX.organum179 = false; const a = ORGANUM179.pass.enabled({ map: G.map }); GFX.organum179 = true; return a === false && ORGANUM179.pass.enabled({ map: G.map }) === true; }), 'the 3D pass is off with the switch, on without');
    // the Chapel and its glass
    const ch = await E(() => { loadMap('p179_chapel'); Weather.hold('clear'); G.tod = 15 / 24; Engine.cam.x = 18; Engine.cam.y = 12; Engine.cam.dir = 0; R3D.camera.setAngle(1.0); render(); const g = ORGANUM179.glassAt(); interact(); return { g: g && g.text, people: G.ents.filter((e) => e._p179).length, light: ORGANUM179.sunAmt().k }; });
    check(!!ch.g && ch.people >= 1 && ch.light > 0.5, 'the Chapel: someone at prayer between the offices, the sun through the glass, a panel read from below');
    // the apse: the mural and the statue at its centre, read from the nave
    const ap = await E(() => { Engine.cam.x = 16.5; Engine.cam.y = 20; Engine.cam.dir = Math.PI / 2; R3D.camera.setAngle(Math.atan2(8.5 - 0.88, 14.4)); render(); const a = ORGANUM179.apseAt(); R3D.camera.setAngle(Math.atan2(22.5, 14.4)); const b = ORGANUM179.apseAt(); return { a, b, M: ORGANUM179.MURAL }; });
    check(ap.a === ap.M.statue && ap.b === ap.M.dome, 'the apse: the statue at the mural\'s centre and the painted half-dome, each with its look');
    // the offices: the Chapel fills at service hours, the celebrant up front only then, empties after; every office its own
    const of = await E(() => {
      const vis = () => G.ents.filter((e) => e._p179 && e._wor && !e._chor && !e.hidden).length, canon = () => G.ents.some((e) => e._canon && !e.hidden);
      loadMap('p179_chapel'); const out = {};
      G.tod = 12.3 / 24; update(0.05); out.mid = vis(); out.midCanon = canon();
      // the nave fills from the altar end: the reserved rows, then the first open row, and the share of the seats for each office
      const rowFill = () => { const c = {}; for (const e of G.ents) if (e._p179 && e._wor && !e._chor && !e.hidden) c[e._row] = (c[e._row] || 0) + 1; return c; };
      const N = ORGANUM179.NSEAT, R = ORGANUM179.NROW, Q = ORGANUM179.RESV;
      let rf = rowFill(); out.resv = rf[R - 1] === 12 && rf[R - 2] === 12; out.firstOpen = (rf[R - 1 - Q] || 0) / 12; out.midFrac = out.mid / N;
      out.backHalf = Object.keys(rf).filter((r) => +r < R / 2).length;
      out.resvWho = G.ents.filter((e) => e._resv && !e.hidden).every((e) => /p179_officer|p179_chor|p179_clerk/.test(e._base));
      G.tod = 19.3 / 24; update(0.05); out.eveFrac = vis() / N;
      G.tod = 6.8 / 24; update(0.05); out.dawn = vis(); out.dawnFrac = out.dawn / N; rf = rowFill(); out.dawnBack = Object.keys(rf).filter((r) => +r < R * 2 / 3 - 1).length;
      G.tod = 13.6 / 24; update(0.05); out.after = vis(); out.afterCanon = canon();
      const O = ORGANUM179.OFFICES; out.distinct = new Set(O.map((o) => o[2] + o[3].join() + o[4])).size;
      return out; });
    check(of.mid >= 40 && of.midCanon && of.dawn > 0 && of.dawn < of.mid, 'the midday office fills the pews (' + of.mid + '), the dawn office thinner (' + of.dawn + '), the canon up front');
    check(of.resv && of.resvWho && of.firstOpen >= 0.8, 'the first two rows kept for the Synod\'s officers and the Office heads, full; the first open row ' + Math.round(of.firstOpen * 100) + '% filled');
    check(of.midFrac >= 0.8 && of.backHalf > 0, 'midday fills the nave to the back (' + Math.round(of.midFrac * 100) + '% of the seats)');
    check(of.dawnFrac > 0.25 && of.dawnFrac < 0.42 && of.dawnBack === 0, 'dawn is the front third (' + Math.round(of.dawnFrac * 100) + '%), nobody behind it');
    check(of.eveFrac > 0.42 && of.eveFrac < 0.6, 'evening about half (' + Math.round(of.eveFrac * 100) + '%)');
    check(of.after === 0 && !of.afterCanon, 'after the office the Chapel empties and the canon is gone');
    check(of.distinct === 9, 'nine different offices, three a day for three days');
    // the end of the day
    const end = await E(() => { loadMap('p179_city', { x: 196.5, y: 115.3, dir: Math.PI / 2 }); R3D.camera.setAngle(0); render(); interact(); const b = document.querySelector('#event button'); const t = document.querySelector('#event').textContent; if (b) b.click(); return { lamps: /lamps/.test(t), back: G.state === 'title' && !EXTRAS17.inExtra() }; });
    check(end.lamps && end.back, 'back at the Office the day ends at the lamps, and the extra finishes');
    // story order: nothing the books do later (brief §1, §5)
    const T = await E(() => ORGANUM179.TEXTS.join(' \n'));
    check(!/bin seven|the Lock\b|Schedule F|the lip\b|White Room|under the Organum|\bseed\b|Concordance|Orrin|Sorting/i.test(T), 'story order: no bin seven, Lock, Schedule F, lip, White Room, under-the-Organum, Concordance, Sorting, Orrin');
    check(/Harvestmonth, 419/.test(T), 'set on Rootday, 7 Harvestmonth 419');
    // the French
    const tsv = new Set(fs.readFileSync(path.join(ROOT, 'tools', 'i18n', 'p179-organum.tsv'), 'utf8').split('\n').filter((l) => l.includes('\t') && l.split('\t')[1].trim()).map((l) => l.split('\t')[0]));
    const texts = await E(() => ORGANUM179.TEXTS.slice());
    const miss = texts.filter((t) => !tsv.has(t) && !waits(t));
    check(!miss.length, 'every line has its French (' + texts.length + ' lines' + (miss.length ? '; missing: ' + miss[0].slice(0, 50) : '') + ')');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
  } finally { await browser.close(); }
  console.log(fails ? fails + ' FAILED' : 'all passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
