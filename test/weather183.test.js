// PREVIEW_URL=http://127.0.0.1:<port> PLAYWRIGHT_MODULE=/path/to/playwright node test/weather183.test.js
// Phase 183: a real weather system (js/weather183.js, the facade in js/weather.js). Design: army/P183-WEATHER/DESIGN.md.
// Seams: WEATHER183.at() (a pure function of map, day, hour); the Weather facade (hold, release, load, set, state, wind);
// weatherLine() (the HUD); LIFE155.wanted (who is out); the presets. Never starts a server or writes saves.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  let failed = 0;
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(URL + '/index.html?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title' && typeof WEATHER183 !== 'undefined' && typeof PRESETS !== 'undefined', null, { timeout: 120000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
    const res = await page.evaluate(() => {
      const out = [];
      const check = (ok, t) => out.push([!!ok, t]);
      const W = WEATHER183;
      const MAPS = { coast: 'cantabile_harbour', reach: 'oakhaven', downs: 'p22_combe', woods: 'whispergrove', organum: 'p179_city', rift: 'p100_watch', heights: 'p96_vigil', peaks: 'p183_peaks_probe' };
      W.REGION_OF.p183_peaks_probe = 'peaks';
      PRESETS.apply('medium'); GFX.changed();
      Weather.release(); W._clear();

      // 1. a pure function of (map, day, hour): the same answer twice, and no Math.random anywhere in the model or the facade
      const a1 = JSON.stringify(W.at('oakhaven', 3, 10.25)), a2 = JSON.stringify(W.at('oakhaven', 3, 10.25));
      W._clear(); const a3 = JSON.stringify(W.at('oakhaven', 3, 10.25));
      check(a1 === a2 && a1 === a3, '1. at() gives the same answer, cached or not');
      loadMap('oakhaven'); G.state = 'play';
      const r0 = Math.random; let draws = 0; Math.random = function () { draws++; return r0(); };
      try {
        for (let i = 0; i < 300; i++) W.at(Object.values(MAPS)[i % 8], i % 90, (i * 7.3) % 24);
        for (let i = 0; i < 200; i++) { G.tod = (G.tod + 0.01) % 1; Weather.tick(0.05); Weather.apply(); }
      } finally { Math.random = r0; }
      check(draws === 0, '1. no Math.random in the model or the facade with the model on (draws: ' + draws + ')');
      const s1 = W.at('p179_city', 1, 9);
      check(['wind', 'dir', 'rain', 'cloud', 'sun'].every((k) => typeof s1[k] === 'number' && Number.isFinite(s1[k])) && s1.dir >= 0 && s1.dir < 360 && s1.sun >= 0 && s1.sun <= 1, '1. the Organum\'s shape {wind, dir, rain, cloud, sun}');

      // 2. neighbours agree: maps of one region share one sky
      let agree = true, why = ''; for (let d = 0; d < 25 && agree; d++) for (let h = 0; h < 24; h += 1.5) { const x = W.at('oakhaven', d, h), y = W.at('clearing', d, h), z = W.at('flume_road', d, h); if (y.src === 'book') continue; if (x.state !== y.state || x.state !== z.state || Math.abs(x.wind - z.wind) > 0.01) { agree = false; why = [d, h, x.state, y.state, z.state, x.src, y.src, z.src, x.region, z.region].join(' '); break; } }
      check(agree, why + '2. Oakhaven, the clearing and the Flume road agree on every hour of Harvestmonth (bar the clearing\'s own book scenes)');

      // 3. fronts move east: each Coast rain onset is followed by the Reach's, then the Woods', then the Organum's
      const onsets = (map) => { const o = []; let was = false; for (let t = 0; t < 40 * 24; t++) { const a = W.at(map, Math.floor(t / 24), t % 24), r = a.rain + a.snow > 0.12; if (r && !was) o.push(t); was = r; } return o; };
      const oc = onsets(MAPS.coast), orr = onsets(MAPS.reach), ow = onsets(MAPS.woods), oo = onsets(MAPS.organum);
      const after = (list, t, within) => list.find((x) => x > t && x <= t + within);
      let ordered = 0, tried = 0;
      for (const t of oc.slice(0, 8)) { const r = after(orr, t, 24); if (r === undefined) continue; tried++; const w = after(ow, r, 30), o = w !== undefined ? after(oo, w, 30) : undefined; if (w !== undefined && o !== undefined) ordered++; }
      check(tried >= 3 && ordered >= 3, '3. a front rains on the Coast, then the Reach, then the Woods, then the Organum (' + ordered + ' of ' + tried + ')');

      // 4. the books' days: every row with fixed values gives them at its place, mid-row
      let bad = [];
      for (const row of W.BOOK) {
        if (typeof row.set !== 'object' || row.when) continue;
        const map = row.maps ? row.maps[0] : MAPS[row.where[0]], d = row.days[0], h = (row.hours[0] + row.hours[1]) / 2;
        const dd = d + Math.floor(h / 24), hh = h % 24, a = W.at(map, dd, hh);
        for (const k of ['wind', 'cloud', 'rain', 'snow', 'fog', 'temp', 'lying']) if (row.set[k] !== undefined && Math.abs(a[k] - row.set[k]) > 0.02) bad.push(row.id + '.' + k + '=' + a[k].toFixed(2));
        if (row.set.dir !== undefined && Math.abs((((a.dir - row.set.dir) % 360) + 540) % 360 - 180) > 1) bad.push(row.id + '.dir');
      }
      check(!bad.length, '4. every book row holds on its day (' + bad.slice(0, 4).join(', ') + ')');
      const gr = W.at('oakhaven', 10, 14.5), gr2 = W.at('oakhaven', 10, 20.5);
      check(Math.abs(gr.dir - 315) < 2 && gr.wind > 0.5 && gr.rain === 0 && Math.abs(gr2.dir - 45) < 12, '4. the Greening: north-west in the afternoon, round to the north-east by evening (B1 l.3628, l.3806)');
      const hz = W.at('oakhaven', 11, 7);
      check(hz.fog > 0.3 && hz.label === 'haze', '4. the morning after the Greening: haze at sunrise (B1 l.4022)');
      const pr = W.at('p17p_road', 73, 15);
      check(pr.state === 'overcast' && pr.lying >= 0.8 && pr.src === 'book', '4. the prologue\'s day, 19 Frostmonth: overcast, the snow lying (B4 P1 l.1649)');
      let brk = false; for (let h = 13; h < 17; h += 0.25) if (W.at('p179_city', 1, h).cloud < 0.35) brk = true;
      check(brk, '4. the clerk\'s day at the Organum has a bright break in the afternoon [PROPOSED]');

      // 5. lore
      let snow = 0; for (let d = 0; d < 25; d++) for (let h = 0; h < 24; h++) for (const m of ['oakhaven', 'whispergrove', 'deepwoods', 'p22_combe', 'greenroot']) { const a = W.at(m, d, h); if (a.snow > 0 || a.state === 'snow') snow++; }
      check(snow === 0, '5. no snow on the Reach, the downs or the Woods in Harvestmonth 419 (B4 P1 l.1092, l.1649): ' + snow);
      let grey = 0, n = 0; for (let d = 0; d < 25; d++) for (let h = 0; h < 24; h++) { const s = W.at('p179_city', d, h).state; n++; if (s !== 'clear') grey++; }
      check(grey / n > 0.75 && grey / n < 0.97, '5. the Organum is grey most hours, with clear spells (' + Math.round(100 * grey / n) + '% not clear)');
      const rf = W.at('p100_watch', 5, 12);
      check(rf.dir === 90 && rf.pitchless && rf.region === 'rift', '5. at the Rift the wind blows off the edge, from the east, pitchless (B3 P1 l.737)');
      check(W.at('p96_vigil', 3, 12).lying >= 0.85 && W.at('p96_vigil', 3, 12).cloud <= 0.35, '5. the Heights: snow lies on the peaks, no cloud deck');
      let sea = 0; for (let d = 0; d < 25; d++) for (let h = 0; h < 24; h++) if (W.at('cantabile_harbour', d, h).fog > 0.42) { sea++; if (h >= 12) sea += 1000; }
      check(sea > 0 && sea < 1000, '5. the Coast has morning sea-fog, burnt off by noon [PROPOSED]');
      check(W.at('oakhaven', 0, 18).state === 'clear' && W.at('oakhaven', 0, 18).rain === 0, '5. the first evening at Oakhaven is fair');

      // 6. the facade: holds are today's numbers; set pins for its hours; load follows the clock unless a host held it
      loadMap('oakhaven'); G.state = 'play'; G.day = 3; G.tod = 0.5;
      const seen = []; const sw0 = Engine.setWeather; Engine.setWeather = function (v) { seen.push(v); return sw0.apply(this, arguments); };
      try { Weather.hold('rain'); Weather.tick(0.05); } finally { Engine.setWeather = sw0; }
      const lastW = seen[seen.length - 1] || {};
      check(Weather.state === 'rain' && Weather.held && Math.abs(Weather.wind - Weather.STATES.rain.wind) < 1e-12, '6. hold: the state and the wind are today\'s');
      check(Math.abs(lastW.haze - 0.12) < 1e-9 && Math.abs(lastW.dark - 0.2) < 1e-9 && Math.abs(lastW.cloud - 0.72) < 1e-9, '6. hold: Engine.setWeather gets today\'s numbers');
      const hw = W.at('oakhaven');
      check(hw.src === 'held' && hw.state === 'rain' && hw.rain === 0.7 && W.at('oakhaven', 3, 12).src !== 'held', '6. at() answers a held sky here, and the model elsewhere');
      check(weatherLine().startsWith('rain'), '6. a held sky keeps the old HUD line');
      Weather.release(); Weather.tick(0.05);
      check(Weather.state === W.at('oakhaven').draw, '6. release hands the sky back to the model');
      G.tod = 0.5; Weather.set('storm', 2); Weather.tick(0.05);
      const pinned = Weather.state === 'storm';
      G.tod += 3 / 24; Weather.tick(0.05);
      check(pinned && Weather.state === W.at('oakhaven').draw, '6. set(state, hours) pins the sky for its game hours, then the clock takes it back');
      Weather.load({ s: 'snow', left: 3 });
      check(Weather.state === W.at('oakhaven').draw && !Weather.held, '6. load follows the clock (nothing new is saved)');
      Weather.load({ s: 'mist', left: 3, h: 1 });
      check(Weather.state === 'mist' && Weather.held, '6. load of a held sky (a co-op host\'s scene) holds it');
      Weather.release();
      UPG.weather = 'fog'; Weather.tick(0.05);
      check(Weather.state === 'mist' && Weather.pinned, '6. UPG.weather set by hand still pins the old way');
      Weather.release(); Weather.tick(0.05);
      GFX.weather183 = false; W._clear();
      const r1 = Math.random; let d2 = 0; Math.random = function () { d2++; return r1(); };
      try { Weather.release(); for (let i = 0; i < 20; i++) Weather.tick(0.05); } finally { Math.random = r1; }
      check(d2 >= 20, '6. switch off: today\'s weather, Math.random and all (' + d2 + ' draws in 20 frames)');
      check(Weather.windDir === null && weatherLine() === Weather.label() + (Weather.wind > 0.6 ? ' · gale' : Weather.wind > 0.35 ? ' · wind' : ''), '6. switch off: the old HUD line, no wind direction');
      GFX.weather183 = true; W._clear(); Weather.release(); Weather.tick(0.05);

      // 7. the HUD names the real weather here, and a place's own sky
      let rainy = null; for (let d = 0; d < 25 && !rainy; d++) for (let h = 0; h < 24; h++) { const a = W.at('oakhaven', d, h + 0.25); if (a.state === 'rain' && W.at('oakhaven', d, Math.floor((h + 0.25) * 2) / 2).state === 'rain') { rainy = [d, h + 0.25]; break; } }
      G.day = rainy[0]; G.tod = rainy[1] / 24; Weather.tick(0.05);
      check(/^(rain|light rain|sleet) · /.test(weatherLine()) && Weather.state === 'rain', '7. the HUD says rain where it rains: ' + weatherLine());
      W.own('p49_meadow', { state: 'rain', draw: 'clear', label: W.WORDS.standing, rain: 0, wind: 0 });
      loadMap('p49_meadow'); G.state = 'play'; Weather.tick(0.05);
      check(weatherLine() === 'the standing rain' && Weather.state === 'clear', '7. a registered sky: the HUD names it, and nothing is drawn falling');
      W.register('p49_meadow', () => null); W._clear();
      check(W.at('p180_valley', 2, 12).region === 'valley', '7. the Valley is its own region');

      // 8. the look: the wind across the view turns with the camera; the new look is off in Original and Low
      loadMap('oakhaven'); G.state = 'play'; G.day = 0; G.tod = 0.6; W._clear(); Weather.tick(0.05);
      const c0 = W.across(0.3), c1 = W.across(0.3 + Math.PI);
      check(Math.abs(c0 + c1) < 1e-9, '8. the wind across the view flips when the camera turns round');
      check(typeof Weather.windDir === 'number' && Math.abs(Weather.windDir - W.windVec().ang) < 1e-9, '8. Weather.windDir is the model\'s');
      PRESETS.apply('original'); const orig = [GFX.weather183, GFX.weatherFx, Weather.windDir];
      PRESETS.apply('low'); const low = GFX.weatherFx; PRESETS.apply('medium'); const med = GFX.weatherFx;
      check(orig[0] === true && orig[1] === false && orig[2] === null && low === false && med === true, '8. the model in every preset; the new look off in Original and Low');

      // 9. people: fewer walk the roads in a storm, the same ones every run
      let storm = null; for (let d = 0; d < 40 && !storm; d++) for (let h = 0; h < 24; h += 0.5) if (W.at('oakhaven', d, h).state === 'storm') { storm = [d, h]; break; }
      let fewer = 'no storm';
      if (storm && typeof LIFE155 !== 'undefined') {
        let on = 0, off = 0, again = 0;
        for (const m of Object.values(G.maps)) {
          if (!m.outdoor || W.regionOf(m.id) !== 'reach') continue;
          on += LIFE155.wanted(m, storm[0], storm[1]).size; again += LIFE155.wanted(m, storm[0], storm[1]).size;
          GFX.weather183 = false; off += LIFE155.wanted(m, storm[0], storm[1]).size; GFX.weather183 = true;
        }
        fewer = on <= off && on === again ? 'ok' : 'on ' + on + ' off ' + off + ' again ' + again;
        check(fewer === 'ok', '9. LIFE155: a storm keeps people in, deterministically (' + on + ' of ' + off + ')');
      } else check(false, '9. found a storm in the Reach to test: ' + fewer);

      // 11. the Options rows: both switches, a choice kept, a preset taking the look back
      PRESETS.apply('medium'); GFX.weather183 = true;
      let rows = 'none';
      try {
        renderAccessibilityMenu();
        const m = document.getElementById('wx183-model'), f = document.getElementById('wx183-fx');
        if (m && f) {
          const f0 = f.textContent; f.click(); const off = GFX.weatherFx === false && f.textContent === 'Off' && W.stored.weatherFx === false;
          PRESETS.apply('medium'); const back = GFX.weatherFx === true && W.stored.weatherFx === null;
          rows = (f0 === 'On' && off && back && m.textContent === 'On') ? 'ok' : JSON.stringify({ f0, off, back, m: m.textContent });
        }
        if (typeof closeModal === 'function') closeModal();
      } catch (e) { rows = 'error ' + e.message; }
      check(rows === 'ok', '11. Options: "Weather from the world" and "Weather by the wind"; a choice is kept, a preset takes the look back (' + rows + ')');
      W.setFlag('weather183', true); W.stored.weather183 = null; GFX.weatherFx = true;

      // 10. the cost: the model is cached per game minute
      W._clear(); const t0 = performance.now(); for (let i = 0; i < 2000; i++) W.here(); const t1 = performance.now();
      for (let i = 0; i < 300; i++) { Weather.tick(1 / 60); Weather.apply(); } const t2 = performance.now();
      check((t1 - t0) < 20 && (t2 - t1) / 300 < 0.25, '10. here() ' + ((t1 - t0) / 2000 * 1000).toFixed(2) + ' us; tick+apply ' + ((t2 - t1) / 300).toFixed(3) + ' ms a frame');
      return out;
    });
    for (const [ok, t] of res) { console.log((ok ? 'ok   ' : 'FAIL ') + t); if (!ok) failed++; }
    if (errors.length) { console.log('FAIL page errors: ' + errors.slice(0, 3).join(' | ')); failed++; }
  } catch (e) { console.log('FAIL ' + (e && e.stack || e)); failed++; }
  await browser.close();
  console.log(failed ? failed + ' failed' : 'weather183: all passed');
  process.exit(failed ? 1 : 0);
})();
