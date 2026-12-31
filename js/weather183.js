// ============================================================
//  weather183 — Phase 183: a real weather system.
//
//  The owner, 8 Dec 2026: "lets bring the function of the organs to reality. that means this game needs a real weather
//  system built." Book Three: "when the wind came across the low land from the Woods it went into the mouths of the
//  towers and they sounded" (B3 P2 l.507). Design: army/P183-WEATHER/DESIGN.md; lore: LORE.md; record:
//  story/Game Layer/Phase 183 - Weather (record).md.
//
//  THE MODEL is a pure function of (place, day, hour): no Math.random, no wall clock, nothing saved, the same sky in
//  every save. Pressure systems are born off the west coast every ~26 game hours (hashed from a fixed seed) and cross the
//  continent east on the prevailing westerly, so a front reaches the Coast, then the Reach, the Woods and, after the
//  Woods, the Organum. Each region adds its climate (Vol VII's seasons, 419's cold from Ashfall, the Coast's Drift and
//  sea-fog, the Reach's dawn mist off the Flume, the Woods' lilac mist, the Organum's grey, the Rift's pitchless wind off
//  the edge, the Heights' snow). The books' own days are rows in BOOK and override the model. A map's own sky (the
//  Valley's standing rain) is registered with register()/own().
//
//  THE API (window.WEATHER183):
//    at(mapId, day?, hour?)  { wind 0..1, dir (degrees FROM, 0 N, 90 E, 270 W), temp (C), cloud, rain, snow, fog, sun,
//                              state (the six old names), kind, wet, lying, pitchless, indoors, label, draw, region, src }
//    here(), forecast(region, hours), regionOf(mapId), windVec(mapId?), register(mapIdOrPrefix, fn), own(id, spec),
//    hudLine(), hudSky(w), left(), keep(key, mapId, day, h), REGIONS, BOOK, TEXTS, on(), fx()
//  THE FACADE: js/weather.js asks this module about G.mapId when on() (GFX.weather183, on in every preset). Hold, release,
//  load, set and UPG.weather keep their meaning: a held sky is today's numbers exactly (at() answers them for here).
//  SWITCHES: GFX.weather183 (the world: on everywhere) and GFX.weatherFx (the new look: slant by the wind's direction,
//  sway by direction, puddles and wet stone after rain, lying snow, cloud drift, the wind's sound everywhere; an
//  unknown preset flag, so off in Original; per-frame, so in LOW_OFF).
// ============================================================
'use strict';

// published as a window property only (no global const), so a test may stub it (window.WEATHER183 = ...) and delete it
const W183_ = (() => {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const bell = (s, c, w) => Math.exp(-(((s - c) / w) ** 2));
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function h32(a, b) {
    let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7f4a7c15, 0xc2b2ae35);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h | 0; };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('weather183: ' + k + (e ? ': ' + (e && e.message || e) : '')); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G;

  // ---------------------------------------------------------------- switches
  if (typeof GFX !== 'undefined') {
    if (GFX.weather183 === undefined) GFX.weather183 = true;          // the world model: not a preset flag, on in every preset
    if (GFX.weatherFx === undefined) GFX.weatherFx = true;            // the new look: a preset flag (off in Original, LOW_OFF)
    if (GFX.FX && !GFX.FX.includes('weatherFx')) GFX.FX.push('weatherFx');
  }
  const on = () => typeof GFX === 'undefined' || GFX.weather183 !== false;
  const fx = () => on() && typeof GFX !== 'undefined' && GFX.weatherFx === true;

  // ---------------------------------------------------------------- the continent (js/travel.js TRAVEL_REALMS centres)
  // x west->east, y north->south, 0..1. Climate numbers are [PROPOSED] unless a line is cited (LORE.md section 2).
  const REGIONS = {
    coast: { x: 0.06, y: 0.5, t0: 1.5, amp: 6, dAmp: 2.5, wK: 1.3, wFloor: 0.3, pK: 1.25, wet: 0.25, seaFog: 0.62 },   // the Drift (SB l.221)
    reach: { x: 0.225, y: 0.45, t0: 0, amp: 9, dAmp: 4.5, wK: 0.9, pK: 1, radFog: 0.6 },                              // dawn mist (B1 l.1887)
    downs: { x: 0.27, y: 0.4, t0: -2, amp: 9, dAmp: 4, wK: 1.2, pK: 1.1, cloudAdd: 0.05, hillFog: 0.55, radFog: 0.3 },
    woods: { x: 0.455, y: 0.46, t0: -0.5, amp: 9, dAmp: 3, wK: 0.55, pK: 1, radFog: 0.4, fog0: 0.46 },                // lilac mist always (V1 l.311)
    organum: { x: 0.615, y: 0.45, t0: -0.5, amp: 10, dAmp: 4, wK: 1.15, wFloor: 0.08, pK: 0.6, grey: true },          // the grey (B3 P2 l.501)
    peaks: { x: 0.735, y: 0.48, t0: -6, amp: 9, dAmp: 4, wK: 1.1, pK: 1.3, cloudAdd: 0.15 },
    rift: { x: 0.93, y: 0.45, t0: -3, amp: 10, dAmp: 3, wK: 1, pK: 1.1, edge: true, cloudFloor: 0.65 },               // V2 l.405-407
    heights: { x: 0.5, y: 0.85, t0: -19, amp: 8, dAmp: 5, wK: 1.2, pK: 0.8, cloudCap: 0.35 },                          // B2 P2 l.523; no cloud deck
    dunes: { x: 0.47, y: 0.12, t0: 4, amp: 13, dAmp: 9, wK: 1.1, pK: 0.25 },
    caldera: { x: 0.82, y: 0.12, t0: -2, amp: 9, dAmp: 4, wK: 1, pK: 0.7 },
    valley: { x: 0.36, y: 0.62, t0: 0, amp: 9, dAmp: 3, wK: 0.15, pK: 0, still: true },                                // B3 P1 l.71, l.343
  };
  const REGION_OF = {
    oakhaven: 'reach', clearing: 'reach', greenroot: 'reach', flume_road: 'reach', flume_landing: 'reach', flume_lowrings: 'reach',
    ln17_orchard: 'reach', p30_hollow: 'reach', p31_bellyard: 'reach', p49_meadow: 'reach', p59_orchard: 'reach', p61_yard: 'reach',
    p79_greenroad: 'reach', p79_road_w: 'reach', p79_road_e: 'reach', p83_stride: 'reach', p83_poundstair: 'reach', p85_sunklanes: 'reach',
    p85_crosspool: 'reach', quarry: 'reach', chapel: 'reach', underhedge: 'reach',
    p20_downs: 'downs', p22_combe: 'downs', p22_hanger: 'downs', p47_stones: 'downs', p83_wethers: 'downs', p83_hollows: 'downs',
    whispergrove: 'woods', deepwoods: 'woods', p85_deepgrove: 'woods', cloister: 'woods', sunken: 'woods', catacombs: 'woods', mausoleum: 'woods', belfry: 'woods',
    cantabile_harbour: 'coast', cantabile_cay: 'coast',
    p96_vigil: 'heights', p96_cliffs: 'heights',
  };
  const PREFIX = [[/^p17p_/, 'reach'], [/^p146c?_/, 'woods'], [/^p179_/, 'organum'], [/^p180_valley$/, 'valley'], [/^p180_/, 'downs'], [/^p(92|95|97|149)_/, 'heights'],
    [/^p96[bcv]?_/, 'heights'], [/^p(100|113[ft]?|114[egrz]?|147)_/, 'rift'], [/^p(35|50|16k)_/, 'ship']];
  let lastOutdoor = 'reach';
  function regionOf(mapId) {
    const id = String(mapId || '');
    try { const m = hasG() && G.maps && G.maps[id]; if (m && m.wx183 && REGIONS[m.wx183.region]) return m.wx183.region; } catch (e) { /* none */ }
    let r = REGION_OF[id];
    if (!r) for (const [rx, v] of PREFIX) if (rx.test(id)) { r = v; break; }
    if (r === 'ship') { try { const f = G.flags || {}; r = f.part4 || f.part3 ? 'woods' : 'reach'; } catch (e) { r = 'reach'; } }
    if (!r) {
      let outdoor = true; try { outdoor = !!(hasG() && G.maps && G.maps[id] && G.maps[id].outdoor); } catch (e) { /* none */ }
      if (outdoor && id) warnOnce('no region for ' + id + ' (the Reach is used)');
      r = lastOutdoor;   // a room is in the country of the street it opens on
    }
    return r;
  }

  // ---------------------------------------------------------------- seasons (Vol VII: 360 days; G.day 0 = 6 Harvestmonth)
  const DOY0 = 276;
  const doyOf = (gday) => ((DOY0 + Math.floor(gday)) % 360 + 360) % 360;
  const seasonT = (doy, R) => 10.5 + R.t0 + R.amp * Math.cos(2 * Math.PI * (doy - 200) / 360);
  // 419: from 1 Ashfall (G.day 25) the Anchors tire and the cold comes in (V5 l.13) [PROPOSED shape]; none before
  const anomaly = (gday) => { const a = gday - 25; return a <= 0 ? 0 : -Math.min(7, a * 0.24); };
  // daylight as the engine draws it (G.tod 0.25 dawn .. 0.75 dusk): a smooth hump, 0 at night
  const daylight = (hour) => Math.sin(Math.PI * clamp((hour - 6) / 13, 0, 1));

  // ---------------------------------------------------------------- fronts
  const SEED = 418, DT = 26, SPAN = 5;   // 418: a fair first evening in the Reach; the Organum grey about 70% of Harvestmonth
  const sysCache = new Map();
  function system(k) {
    let s = sysCache.get(k); if (s) return s;
    const r = (i) => h32(SEED * 7919 + k, i);
    const doy = doyOf(Math.floor(k * DT / 24));
    const winter = 0.5 - 0.5 * Math.cos(2 * Math.PI * (doy - 200) / 360);
    const low = r(3) < 0.6 + 0.25 * winter;
    s = { k, tk: k * DT + r(1) * 10, v: (0.45 + 0.3 * r(2)) / 24, w: 0.13 + 0.1 * r(4), A: (0.45 + 0.55 * r(5)) * (low ? 1 : 0.8), low, yc: 0.3 + 0.4 * r(6) };
    if (sysCache.size > 256) sysCache.clear();
    sysCache.set(k, s); return s;
  }
  // the raw sky over a region at game time t (hours since G.day 0): no book rows, no holds
  function model(regId, t) {
    const R = REGIONS[regId] || REGIONS.reach, gday = Math.floor(t / 24), hour = t - gday * 24, doy = doyOf(gday);
    let cloud = 0.34, pr = 0, wx = 0.2, wy = 0, dT = 0, showers = 0;                 // the prevailing westerly blows toward +x
    const k1 = Math.floor(t / DT);
    for (let k = k1 - SPAN; k <= k1; k++) {
      const Sy = system(k), c = -0.35 + Sy.v * (t - Sy.tk);
      const s = (R.x - c) / Sy.w, lat = Math.exp(-(((R.y - Sy.yc) / 0.35) ** 2)), A = Sy.A * lat;
      if (A < 0.01) continue;
      if (Sy.low) {
        cloud += A * 0.85 * clamp((2.2 - s) / 1.6, 0, 1) * clamp((s + 1.1) / 0.8, 0, 1);
        pr += A * (0.45 * bell(s, 0.35, 0.3) + 1.0 * bell(s, -0.22, 0.12));
        showers += A * 0.4 * clamp((-0.35 - s) / 0.2, 0, 1) * clamp((s + 1.4) / 0.4, 0, 1);
        const sp = A * (0.25 + 0.75 * bell(s, -0.2, 0.4)) * 0.9 * bell(s, 0, 1.6);
        // SSE ahead, backing SSW in the rain, WSW at the cold front, veering WNW behind it
        const dir = s > 0.7 ? 150 : s > 0 ? lerp(210, 150, s / 0.7) : s > -0.25 ? lerp(250, 210, (s + 0.25) / 0.25) : lerp(300, 250, clamp((s + 0.8) / 0.55, 0, 1));
        const b = (dir + 180) * Math.PI / 180; wx += Math.sin(b) * sp; wy += -Math.cos(b) * sp;
        dT += A * (2 * bell(s, 0.2, 0.4) - 3 * clamp((-0.25 - s) / 0.6, 0, 1) * clamp((s + 2) / 0.6, 0, 1));
      } else {
        const kk = A * bell(s, 0, 1.1); cloud -= 0.45 * kk; wx *= 1 - 0.5 * kk; wy *= 1 - 0.5 * kk;
      }
    }
    if (R.wet) showers += R.wet * clamp((cloud - 0.45) / 0.3, 0, 1);
    if (showers > 0) { const n = h32(SEED + Math.floor(t / 2), Math.round(R.x * 100)); if (n < 0.4) pr += showers * (0.5 + n); }
    let wind = Math.hypot(wx, wy) * R.wK, dir = ((Math.atan2(-wx, wy) * 180 / Math.PI) + 360) % 360;
    if (R.edge) { wind = 0.55 + 0.15 * Math.sin(t / 7); dir = 90; }                   // off the edge of the world, from the east
    wind = clamp(Math.max(wind, R.wFloor || 0), 0, 1);
    cloud = clamp(cloud + (R.cloudAdd || 0), 0, 1);
    if (R.grey) cloud = Math.max(cloud, 0.6 + 0.13 * Math.sin(t / 9.3 + 1) + 0.08 * Math.sin(t / 27.1 + 2) + 0.05);   // the Organum's grey [PROPOSED]
    if (R.cloudFloor) cloud = Math.max(cloud, R.cloudFloor * (0.85 + 0.15 * Math.sin(t / 11)));
    if (R.cloudCap) cloud = Math.min(cloud, R.cloudCap);
    pr = clamp(pr * R.pK * sstep(0.45, 0.7, cloud), 0, 1);
    const day = daylight(hour);
    const temp = seasonT(doy, R) + anomaly(gday) + dT + R.dAmp * (1 - 0.6 * cloud) * (day * 1.2 - 0.55);
    let fog = R.fog0 || 0;
    if (R.radFog && cloud < 0.5 && wind < 0.3) fog = Math.max(fog, R.radFog * clamp(1 - (wind - 0.12) / 0.18, 0, 1) * (hour < 10 ? bell(hour, 6.5, 2.2) : hour > 20 ? 0.5 : 0));
    if (R.hillFog && cloud > 0.75) fog = Math.max(fog, R.hillFog * (cloud - 0.75) / 0.25);
    // the Coast's morning sea-fog: light onshore wind (from the west quarter), burning off by late morning [PROPOSED]
    if (R.seaFog && wind < 0.42 && pr < 0.1 && (dT > 0.1 || cloud < 0.3) && hour > 3 && hour < 11.5) {   // warm moist air, or a still clear night, over the cold sea
      const onshore = Math.max(0, Math.cos((dir - 270) * Math.PI / 180));
      fog = Math.max(fog, R.seaFog * onshore * clamp((0.42 - wind) / 0.1, 0, 1) * sstep(3, 5, hour) * (1 - sstep(9, 11.5, hour)));
    }
    if (R.still) { wind = Math.min(wind, 0.05); }
    return { wind, dir, temp, cloud, pr, fog };
  }

  // ---------------------------------------------------------------- the books' own days (LORE.md section 3)
  // t0/t1 in game hours since G.day 0 (day*24 + hour). where: regions; maps: ids or prefixes ending in '_'.
  // set: fields, or fn(hour, base) -> fields. Values win over the model; a row ramps in and out over half an hour.
  const D = (day, hour) => day * 24 + hour;
  const BOOK = [
    // ---- Book One, Harvestmonth 419 (the game's own time). Book One gives weekdays, not dates: nominal days [PROPOSED].
    { id: 'b1-dawns', days: [1, 5], hours: [4.5, 8.5], maps: ['clearing', 'p49_meadow'], set: { fog: 0.56, wind: 0.08, cloud: 0.25, rain: 0, snow: 0 }, src: 'B1 l.612, l.1887 (dew; "the stumps ... stood in the mist like mourners")' },
    { id: 'b1-tam', days: [4, 5], hours: [20, 28], maps: ['clearing', 'p49_meadow'], set: { fog: 0.5, wind: 0.1, cloud: 0.55, rain: 0, snow: 0 }, src: 'B1 l.2089 ("a long grey slope of wet grass and mist"), l.2191 (the dark sky)' },
    { id: 'b1-driftday', days: [6, 6], hours: [12, 20], where: ['reach', 'downs'], set: { rain: 0, snow: 0, cloud: 0.4, wind: 0.3 }, src: 'B1 l.2527, l.2646 (Driftday afternoon; "the wind coming up off the quarry")' },
    { id: 'b1-greening', days: [10, 10], hours: [12, 21], where: ['reach', 'downs', 'woods'], src: 'B1 l.3354, l.3628 (wind pushing the Kestrel south-east), l.3806 ("set a course north-east, into the wind")',
      set: (h) => ({ rain: 0, snow: 0, cloud: 0.45, wind: h < 17 ? 0.55 : lerp(0.55, 0.35, (h - 17) / 4), dir: h < 17 ? 315 : (315 + 90 * clamp((h - 17) / 4, 0, 1)) % 360 }) },
    { id: 'b1-haze', days: [11, 11], hours: [4.5, 10], where: ['reach', 'downs', 'woods'], set: { fog: 0.36, cloud: 0.3, rain: 0, snow: 0 }, src: 'B1 l.4022 ("The sun came up somewhere behind the haze, pale as a coin under water")' },
    { id: 'b1-cloister', days: [11, 24], hours: [20, 28], maps: ['cloister'], when: () => !!(hasG() && G.flags && G.flags.part3), set: { fog: 0.78, wind: 0.05, rain: 0, snow: 0 }, src: 'B1 l.4878, l.5338 ("the fog had thickened until the orchard wall was a suggestion")' },
    // the clerk's day at the Organum: Rootday 7 Harvestmonth; the model's grey, with a bright break in the afternoon [PROPOSED]
    { id: 'organum-break', days: [1, 1], hours: [14.5, 16.2], where: ['organum'], set: { cloud: 0.22, rain: 0, snow: 0, fog: 0 }, src: '[PROPOSED] (the coordinator, 8 Dec: one bright break so the Chapel shows its colours)' },
    // ---- Book Two, the Rust Coast, Ashfall (G.day = 24 + day of month)
    { id: 'b2-4af-dawn', days: [28, 28], hours: [4, 11], where: ['coast'], set: { rain: 0, wind: 0.45, dir: 250, fog: 0 }, src: 'B2 P1a l.19, l.228' },
    { id: 'b2-4af-night', days: [28, 28], hours: [19, 26.5], where: ['coast'], set: { rain: 0.5, cloud: 0.9, wind: 0.4, dir: 225, fog: 0 }, src: 'B2 P1b l.44 ("rain on his shoulders"); l.262 (later "the rain stopped")' },
    { id: 'b2-7af', days: [31, 31], hours: [15.5, 24], where: ['coast'], set: (h) => ({ rain: h < 16 ? 0.2 : 0.62, cloud: 0.95, wind: 0.68, dir: 225, fog: 0 }), src: 'B2 P1b l.777 ("by four o\'clock, a black wall of it with the rain walking on the water"), l.783, l.835' },
    { id: 'b2-8af-dawn', days: [32, 32], hours: [4, 12], where: ['coast'], set: { rain: 0.1, cloud: 0.8, wind: 0.6, dir: 225, fog: 0 }, src: 'B2 P1b l.835 ("wind south-west and rising")' },
    { id: 'b2-8af-night', days: [32, 32], hours: [18, 30], where: ['coast'], set: { rain: 0.92, cloud: 1, wind: 0.95, dir: 225, fog: 0 }, src: 'B2 P1b l.1181 (the Salt Stair a waterfall), l.1273 ("The storm was coming from the south-west")' },
    { id: 'b2-9af', days: [33, 33], hours: [6.5, 12], where: ['coast'], set: { rain: 0.05, cloud: 0.6, wind: 0.42, dir: 250, fog: 0 }, src: 'B2 P2 l.40 ("the morning wind")' },
    { id: 'b2-10af', days: [34, 34], hours: [4.5, 12], where: ['coast'], set: { rain: 0, cloud: 0.35, wind: 0.5, dir: 315, fog: 0 }, src: 'B2 P2 l.447 ("with the wind in the north-west")' },
    // ---- Book Three
    { id: 'b3-13af', days: [37, 37], hours: [19, 29], where: ['downs'], set: { wind: 0.22, rain: 0, snow: 0 }, src: 'B3 P1 l.71 ("There was always a little wind on the Combe")' },
    { id: 'b3-woodsedge', days: [48, 52], hours: [0, 24], where: ['woods'], set: { fog: 0.62, wind: 0.06, rain: 0, snow: 0 }, src: 'B3 P2 l.1451-1519 (the lilac mist, still)' },
    { id: 'b3-28af', days: [52, 52], hours: [6, 14], where: ['organum'], set: { cloud: 0.86, wind: 0.48, dir: 270, rain: 0 }, src: 'B3 P2 l.501 ("came up out of the grey"), l.507, l.559 (the pipes breathe in the wind)' },
    { id: 'b3-6fm-ice', days: [60, 60], hours: [2, 8], where: ['rift'], set: { temp: -1.5, rain: 0, snow: 0 }, src: 'B3 P3 l.1027 ("a skin of ice on top")' },
    { id: 'b3-6fm-rain', days: [60, 60], hours: [11.5, 34], where: ['rift'], set: { rain: 0.24, snow: 0, kind: 'rain', temp: 2.5, cloud: 0.9 }, src: 'B3 P3 l.907 ("it began to rain, very lightly, out of the grey over the Rift"), l.1433, l.1653' },
    // ---- Book Four, Frostmonth (G.day = 54 + day of month)
    { id: 'b4-16fm', days: [70, 70], hours: [0, 24], where: ['rift'], set: { snow: 0.34, rain: 0, kind: 'snow', temp: -3 }, src: 'B4 P1 l.18 ("the first snow of the winter")' },
    { id: 'b4-fortis', days: [71, 72], hours: [6, 24], where: ['peaks'], set: { rain: 0.25, snow: 0.25, kind: 'sleet', temp: 1.5, fog: 0.3, cloud: 0.95 }, src: 'B4 P1 l.148-160 ("Fortis came up out of the sleet"), l.380, l.454' },
    { id: 'b4-17fm', days: [71, 72], hours: [20, 24], where: ['reach'], set: { snow: 0.32, rain: 0, kind: 'snow', temp: -2, cloud: 0.9 }, src: 'B4 P1 l.1597 ("It had snowed again on the first night"), B4 P2 l.18' },
    // the prologue's day: the snow lies, the sky is overcast and WINTER17 draws the falling snow (as the old hold('overcast') did)
    { id: 'b4-19fm', days: [73, 73], hours: [0, 24], where: ['reach'], set: { snow: 0.1, rain: 0, kind: 'snow', temp: -3, cloud: 0.85, lying: 0.85, fog: 0 }, src: 'B4 P1 l.1649-1659, l.1717 ("with the snow falling on her"), l.1725' },
    { id: 'b4-19fm-grove', days: [73, 73], hours: [0, 24], where: ['woods'], set: { fog: 0.72, snow: 0, rain: 0, temp: -5, lying: 0.6, wind: 0.04 }, src: 'B4 P1 l.1092-1104 ("It had snowed in the Woods"; "The mist had frozen")' },
    { id: 'b4-20fm-coast', days: [74, 74], hours: [4, 14], where: ['coast'], set: { wind: 0.5, dir: 270, rain: 0, snow: 0, fog: 0 }, src: 'B4 P1 l.658 (the last of the way against the high westerly), l.684, l.850-880' },
    { id: 'b4-21fm', days: [75, 75], hours: [13, 17.5], where: ['reach'], set: { snow: 0.36, rain: 0, kind: 'snow', temp: -2, cloud: 0.9, lying: 0.85 }, src: 'B4 P1 l.2585 ("the grey afternoon, with the snow coming down")' },
    { id: 'b4-22fm', days: [76, 76], hours: [19, 30], where: ['heights'], set: { cloud: 0.05, snow: 0, rain: 0, temp: -12 }, src: 'B4 P2 l.471 ("frost on the cobbles and the stars out over the gulf")' },
  ];
  const rowHits = (row, regId, mapId) => {
    if (row.where && row.where.includes(regId)) return true;
    if (row.maps) for (const m of row.maps) if (m === mapId || (m.endsWith('_') && mapId.startsWith(m))) return true;
    return false;
  };
  function bookAt(regId, mapId, t) {
    let out = null;
    for (const row of BOOK) {
      const t0 = D(row.days[0], row.hours[0]), span = row.hours[1] - row.hours[0];
      // rows repeat on each day of their span
      for (let d = row.days[0]; d <= row.days[1]; d++) {
        const a = D(d, row.hours[0]), b = a + span; if (t < a - 0.5 || t > b + 0.5) continue;
        if (!rowHits(row, regId, mapId)) break;
        if (row.when) { try { if (!row.when()) break; } catch (e) { break; } }
        const w = sstep(a - 0.5, a, t) * (1 - sstep(b, b + 0.5, t)); if (w <= 0) continue;
        const hour = t - d * 24;
        const set = typeof row.set === 'function' ? row.set(hour) : row.set;
        out = out || {}; out._w = Math.max(out._w || 0, w); out._src = row.src; out._id = row.id;
        for (const k in set) out[k] = { v: set[k], w: Math.max(w, out[k] ? out[k].w : 0) };
        void t0;
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- registered skies (a map's own weather)
  const REG = [];
  function register(idOrPrefix, fn) { if (typeof idOrPrefix === 'string' && typeof fn === 'function') { for (let i = REG.length - 1; i >= 0; i--) if (REG[i][0] === idOrPrefix) REG.splice(i, 1); REG.push([idOrPrefix, fn]); } }
  const own = (id, spec) => register(id, () => spec);
  function regFor(mapId) { for (let i = REG.length - 1; i >= 0; i--) { const k = REG[i][0]; if (k === mapId || (k.endsWith('_') && mapId.startsWith(k))) return REG[i][1]; } return null; }

  // ---------------------------------------------------------------- the derived state (the six old names)
  function stateOf(w) {
    const p = w.rain + w.snow;
    if (p > 0.55 && w.wind > 0.55) return 'storm';
    if (w.snow > 0.15 && w.snow >= w.rain) return 'snow';
    if (w.rain > 0.12 || w.snow > 0.15) return w.snow > w.rain ? 'snow' : 'rain';
    if (w.fog > 0.42) return 'mist';
    if (w.cloud > 0.6) return 'overcast';
    return 'clear';
  }
  // the sky over a region at t with the book rows: what at() is built from, and what wet/lying sum over the past
  function sky(regId, mapId, t) {
    const m = model(regId, t);
    const day = Math.floor(t / 24), hour = t - day * 24;
    let rain, snow, kind = null;
    const k0 = m.temp < 0.5 ? 'snow' : m.temp < 2.5 ? 'sleet' : 'rain';
    if (k0 === 'snow') { snow = m.pr; rain = 0; } else if (k0 === 'sleet') { snow = m.pr * 0.5; rain = m.pr * 0.5; } else { rain = m.pr; snow = 0; }
    const o = { wind: m.wind, dir: m.dir, temp: m.temp, cloud: m.cloud, rain, snow, fog: m.fog, lying: null, src: 'model', book: null };
    const b = bookAt(regId, mapId, t);
    if (b) {
      for (const k of ['wind', 'temp', 'cloud', 'rain', 'snow', 'fog', 'lying']) if (b[k]) o[k] = o[k] == null ? b[k].v : lerp(o[k], b[k].v, b[k].w);
      if (b.dir) { let d = b.dir.v - o.dir; d = ((d + 540) % 360) - 180; o.dir = (o.dir + d * b.dir.w + 360) % 360; }
      if (b.kind && b.kind.w > 0.5) kind = b.kind.v;
      if (b._w > 0.5) { o.src = 'book'; o.book = b._id; }
    }
    o.kind = (o.rain + o.snow) > 0.02 ? (kind || (o.snow > 0.02 && o.rain > 0.02 ? 'sleet' : o.snow > o.rain ? 'snow' : 'rain')) : null;
    o.sun = clamp(daylight(hour) * (1 - 0.9 * Math.pow(o.cloud, 1.5)) * (1 - 0.7 * o.fog), 0, 1);
    return o;
  }
  // ground wetness: the last 12 hours of rain, drying with sun and wind; snow cover: the last 72 hours, melting above 1 C
  const histCache = new Map();
  function history(regId, mapId, t) {
    const hr = Math.floor(t), key = regId + '|' + (REGIONS[regId] && mapId) + '|' + hr;
    let h = histCache.get(key); if (h) return h;
    let wet = 0;
    for (let i = 12; i >= 1; i--) { const s = sky(regId, mapId, hr - i); wet = wet * (1 - (0.05 + 0.12 * s.sun + 0.06 * s.wind)) + s.rain * 0.55; }
    let lying = 0;
    for (let i = 72; i >= 3; i -= 3) { const s = sky(regId, mapId, hr - i); lying = lying * (s.temp > 1 ? clamp(1 - 0.05 * (s.temp - 1), 0, 1) : 0.995) + s.snow * 0.5; }
    const R = REGIONS[regId] || REGIONS.reach;
    if (R.t0 <= -10) lying = Math.max(lying, 0.85);                                         // the Heights' snow does not go off
    h = { wet: clamp(wet, 0, 1), lying: clamp(lying, 0, 1) };
    if (histCache.size > 512) histCache.clear();
    histCache.set(key, h); return h;
  }

  // ---------------------------------------------------------------- at()
  const LEGACY = {   // what a held sky answers: the old STATES table's numbers (js/weather.js)
    clear: { cloud: 0.06, rain: 0, snow: 0, fog: 0 }, overcast: { cloud: 0.6, rain: 0, snow: 0, fog: 0.05 },
    rain: { cloud: 0.72, rain: 0.7, snow: 0, fog: 0.12 }, storm: { cloud: 0.95, rain: 1, snow: 0, fog: 0.17 },
    mist: { cloud: 0.3, rain: 0, snow: 0, fog: 0.6 }, snow: { cloud: 0.62, rain: 0, snow: 1, fog: 0.14 },
  };
  const cache = new Map();
  const nowDay = () => (hasG() ? Math.max(0, Math.floor(Number(G.day) || 0)) : 0);
  const nowHour = () => (hasG() ? ((((Number(G.tod) || 0) % 1) + 1) % 1) * 24 : 12);
  function heldHere(mapId, live) {
    if (!live || !hasG() || mapId !== G.mapId || typeof Weather === 'undefined') return null;
    try { if (Weather.held || Weather.pinned) return Weather.state; } catch (e) { /* none */ }
    return null;
  }
  function at(mapId, day, hour) {
    const id = String(mapId == null ? (hasG() ? G.mapId : '') : mapId);
    const live = day === undefined && hour === undefined;
    const d = day === undefined ? nowDay() : Math.floor(Number(day) || 0);
    const h = hour === undefined ? nowHour() : clamp(Number(hour) || 0, 0, 23.999);
    const regId = regionOf(id);
    let indoors = false; try { indoors = !!(hasG() && G.maps && G.maps[id] && !G.maps[id].outdoor); } catch (e) { /* none */ }
    const held = heldHere(id, live);
    const key = id + '|' + d + '|' + Math.floor(h * 60) + '|' + (held || '');
    let w = cache.get(key); if (w) return w;
    const t = d * 24 + h;
    if (held) {
      const L = LEGACY[held] || LEGACY.clear, st = (typeof Weather !== 'undefined' && Weather.STATES && Weather.STATES[held]) || { wind: 0.15 };
      w = { wind: st.wind, dir: 270, temp: seasonT(doyOf(d), REGIONS[regId] || REGIONS.reach) + anomaly(d), cloud: L.cloud, rain: L.rain, snow: L.snow, fog: L.fog,
        kind: L.rain ? 'rain' : L.snow ? 'snow' : null, wet: L.rain ? 0.8 : 0, lying: 0, pitchless: false, state: held, draw: held, src: 'held' };
      w.sun = clamp(daylight(h) * (1 - 0.9 * Math.pow(w.cloud, 1.5)) * (1 - 0.7 * w.fog), 0, 1);
    } else {
      const s = sky(regId, id, t), hist = history(regId, id, t);
      w = { wind: s.wind, dir: s.dir, temp: s.temp, cloud: s.cloud, rain: s.rain, snow: s.snow, fog: s.fog, sun: s.sun, kind: s.kind,
        wet: Math.max(hist.wet, s.rain * 0.6), lying: s.lying == null ? hist.lying : s.lying, pitchless: !!(REGIONS[regId] && REGIONS[regId].edge), src: s.src, book: s.book };
      // the state is read on a half-hour grid, so a value near a threshold cannot flicker
      const tg = Math.floor(t * 2) / 2, g = tg === t ? s : sky(regId, id, tg);
      w.state = stateOf(g); w.draw = w.state;
    }
    w.region = regId; w.indoors = indoors;
    const fn = regFor(id);
    if (fn) { try { const o = fn(w, { mapId: id, day: d, hour: h }); if (o && typeof o === 'object') { w = Object.assign({}, w, o); w.src = 'own'; if (!o.draw && o.state) w.draw = o.state; } } catch (e) { warnOnce('register ' + id, e); } }
    w.label = hudSky(w);
    Object.freeze(w);
    if (cache.size > 600) cache.clear();
    cache.set(key, w); return w;
  }
  // (measured 8 Dec: a string key per call cost about 0.3 ms a frame at 4x on the Combe; plain comparisons instead)
  let hereF = { map: null, day: -1, min: -1, held: '', w: null };
  function here() {
    if (!hasG()) return at('reach');
    const min = Math.floor(nowHour() * 60), held = typeof Weather !== 'undefined' && (Weather.held || Weather.pinned) ? Weather.state : '';
    if (hereF.w && hereF.map === G.mapId && hereF.day === G.day && hereF.min === min && hereF.held === held) return hereF.w;
    hereF = { map: G.mapId, day: G.day, min, held, w: at(G.mapId) };
    try { if (G.map && G.map.outdoor) lastOutdoor = hereF.w.region; } catch (e) { /* none */ }
    return hereF.w;
  }
  // the world vector the wind blows TOWARD, in map coordinates (x east, y south), times its strength
  function windVec(mapId) {
    const w = mapId === undefined ? here() : at(mapId);
    const b = (w.dir + 180) * Math.PI / 180;
    return { x: Math.sin(b) * w.wind, y: -Math.cos(b) * w.wind, k: w.wind, ang: Math.atan2(-Math.cos(b), Math.sin(b)) };
  }
  // the wind's component across the view (+ = blowing toward screen-right) for a camera heading cam.dir
  function across(camDir) { const v = windVec(); return v.x * -Math.sin(camDir) + v.y * Math.cos(camDir); }
  function forecast(region, hours) {
    const reg = REGIONS[region] ? region : regionOf(region);
    const out = [], d = nowDay(), h0 = nowHour(), n = clamp(Math.floor(Number(hours) || 24), 1, 240);
    for (let i = 0; i <= n; i++) { const t = d * 24 + h0 + i, s = sky(reg, '', t); s.state = stateOf(s); out.push({ h: i, day: Math.floor(t / 24), hour: t % 24, state: s.state, wind: s.wind, dir: s.dir, temp: s.temp, cloud: s.cloud, rain: s.rain, snow: s.snow, fog: s.fog }); }
    return out;
  }
  // hours until here's state changes (the rest panel's "N minutes of it left"), scanned on the half-hour grid, 24 h at most
  let leftF = { k: '', v: 3 };
  function left() {
    if (!hasG()) return 3;
    const w = here(), k = G.mapId + '|' + G.day + '|' + Math.floor(nowHour() * 4);
    if (leftF.k === k) return leftF.v;
    let v = 24;
    if (w.src === 'held') v = 12;
    else { const reg = w.region, t = nowDay() * 24 + nowHour(); for (let i = 0.5; i <= 24; i += 0.5) { const tg = Math.floor((t + i) * 2) / 2; if (stateOf(sky(reg, G.mapId, tg)) !== w.state) { v = i; break; } } }
    leftF = { k, v }; return v;
  }

  // ---------------------------------------------------------------- words (every line in tools/i18n/p183-weather.tsv)
  const DIRS = [S('north'), S('north-east'), S('east'), S('south-east'), S('south'), S('south-west'), S('west'), S('north-west')];
  const WORDS = {
    clear: S('clear'), overcast: S('overcast'), rain: S('rain'), lightRain: S('light rain'), storm: S('storm'), mist: S('mist'), snow: S('snow'),
    sleet: S('sleet'), haze: S('haze'), lilac: S('lilac mist'), seaFog: S('sea-fog'), grey: S('grey'), still: S('still'), pitchless: S('wind off the edge, without a sound'),
    standing: S('the standing rain'),
  };
  const WINDS = {};
  for (const [k, t] of [['breeze', 'a breeze from the '], ['wind', 'wind from the '], ['gale', 'a gale from the ']]) WINDS[k] = DIRS.map((d) => S(t + d));
  const dirIdx = (dir) => Math.round((((dir % 360) + 360) % 360) / 45) % 8;
  function hudSky(w) {
    if (w.label && w.src === 'own') return w.label;
    const st = w.state;
    if ((st === 'rain' || st === 'snow') && w.kind === 'sleet') return WORDS.sleet;
    if (st === 'rain' && w.rain < 0.3) return WORDS.lightRain;
    if (st === 'mist' && w.region === 'woods') return WORDS.lilac;
    if (st === 'mist' && w.region === 'coast') return WORDS.seaFog;
    if (st === 'overcast' && w.region === 'organum') return WORDS.grey;
    if (st === 'clear' && w.fog > 0.25) return WORDS.haze;
    return WORDS[st] || WORDS.clear;
  }
  function hudWind(w) {
    if (w.pitchless) return WORDS.pitchless;
    if (w.wind < 0.12) return WORDS.still;
    const i = dirIdx(w.dir);
    return (w.wind < 0.35 ? WINDS.breeze : w.wind < 0.6 ? WINDS.wind : WINDS.gale)[i];
  }
  function hudLine() {
    const w = here();
    if (w.src === 'held') return null;   // a held sky keeps the old line (js/weather.js)
    const s = hudSky(w), wd = hudWind(w);
    return w.src === 'own' && w.label ? w.label + (w.wind >= 0.12 ? ' · ' + wd : '') : s + ' · ' + wd;
  }
  // the line when the sky turns, by region [PROPOSED]
  const SAY = {
    clear: S('The cloud breaks up and goes east. Sound carries again.'),
    overcast: S('Cloud comes up from the west, flat and grey.'),
    rain: S('Rain comes in on the west wind. Sound will not carry.'),
    storm: S('A storm comes up out of the west. The road will be slow, and loud, and lit in pieces.'),
    mist: S('A mist comes up off the low ground and sits down in the streets. They will not see you coming.'),
    snow: S('Snow comes on the wind. It will crunch, and they will hear it.'),
    coastMist: S('A sea-fog comes in off the water and sits down on the quays.'),
    woodsMist: S('The lilac mist thickens between the willows.'),
    rift: S('The wind comes off the edge, and carries nothing.'),
  };
  function say(state, w) {
    if (state === 'mist' && w && w.region === 'coast') return SAY.coastMist;
    if (state === 'mist' && w && w.region === 'woods') return SAY.woodsMist;
    if (w && w.region === 'rift' && (state === 'clear' || state === 'overcast')) return SAY.rift;
    return SAY[state] || SAY.clear;
  }

  // ---------------------------------------------------------------- people: who stays out (LIFE155, deterministic)
  // keep: 1 fair, 0.85 light rain, 0.6 heavy rain, 0.35 storm, 0.75 snow [PROPOSED]
  function keepFrac(w) { if (!w || w.src === 'own') return 1; const st = w.state; return st === 'storm' ? 0.35 : st === 'snow' ? 0.75 : st === 'rain' ? (w.rain > 0.5 ? 0.6 : 0.85) : 1; }
  function keep(key, mapId, day, h) {
    if (!on()) return true;
    // a held sky here (a scene, a test) governs who is out here, as it governs everything else
    let held = false; try { held = hasG() && mapId === G.mapId && typeof Weather !== 'undefined' && (Weather.held || Weather.pinned); } catch (e) { held = false; }
    const w = held ? at(mapId) : at(mapId, day, Math.floor(h * 2) / 2), k = keepFrac(w);
    return k >= 1 || h32(hashStr(String(key)), (day | 0) * 48 + Math.floor(h * 2)) < k;
  }

  // ---------------------------------------------------------------- the look's helpers (lightning, lying snow)
  // a deterministic flicker and bolt cadence from game seconds (never Math.random)
  const gameSec = () => (hasG() ? (nowDay() * 24 + nowHour()) * 3600 : 0);
  function flicker() { const s = gameSec(); return 0.55 + 0.45 * h32(Math.floor(s * 30) | 0, 7); }
  function boltGap(n) { return 7 + 10 * h32(SEED + (n | 0), 11); }
  function thunderDelay(n) { return 500 + 1100 * h32(SEED + (n | 0), 13); }
  // lying snow: WINTER17 shows it where the model says it lies (only maps nobody else has dressed for winter)
  const mine = new Set();
  let snowT = 0;
  function tickLook(dt) {
    snowT -= dt || 0; if (snowT > 0) return; snowT = 0.5;
    if (typeof WINTER17 === 'undefined' || !WINTER17.apply || !hasG() || !G.map || !G.map.outdoor) return;
    const id = G.mapId;
    try {
      const cur = WINTER17.active(id), w = here();
      const want = fx() && w.src !== 'held' && w.lying > 0.08;
      if (want && (!cur || mine.has(id))) {
        const snow = Math.round(clamp(w.lying, 0, 1) * 20) / 20;
        if (!cur || Math.abs(cur.snow - snow) > 0.04) { WINTER17.apply(id, { snow, fall: 0, breath: w.temp < 3, grade: Math.round(snow * 0.45 * 20) / 20 }); mine.add(id); }
      } else if (!want && mine.has(id) && cur) { WINTER17.clear(id); mine.delete(id); }
    } catch (e) { warnOnce('winter', e); }
  }

  // ---------------------------------------------------------------- Options rows (Options -> Difficulty, Visuals & Accessibility)
  // A choice made here is kept (octave.weather183.v1); choosing a preset afterwards hands weatherFx back to the preset.
  const KEY = 'octave.weather183.v1';
  const ROWS = [
    ['weather183', S('Weather from the world'), S('the weather crosses the world from the west, place by place, as it does in the books. Off: the old random sky'), 'wx183-model'],
    ['weatherFx', S('Weather by the wind'), S('rain and snow slant with the wind; grass, trees, smoke and cloaks lean downwind; puddles after rain; snow lies when it is cold'), 'wx183-fx'],
  ];
  const stored = { weather183: null, weatherFx: null };
  let mineChanging = false;
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k in stored) if (typeof o[k] === 'boolean') stored[k] = o[k]; } catch (e) { /* none saved */ }
  const saveStored = () => { try { localStorage.setItem(KEY, JSON.stringify(stored)); } catch (e) { /* private mode */ } };
  if (typeof GFX !== 'undefined') {
    for (const k in stored) if (stored[k] !== null) GFX[k] = stored[k];
    if (GFX.onChange) GFX.onChange(() => { if (!mineChanging && stored.weatherFx !== null && GFX.weatherFx !== stored.weatherFx) { stored.weatherFx = null; saveStored(); } });   // a preset took over
  }
  function setFlag(k, v) {
    mineChanging = true;
    try { GFX[k] = !!v; stored[k] = !!v; saveStored(); if (GFX.changed) GFX.changed(); } finally { mineChanging = false; }
    try { cache.clear(); histCache.clear(); hereF = { map: null, day: -1, min: -1, held: '', w: null }; } catch (e) { /* none */ }
  }
  function appendRows() {
    if (typeof document === 'undefined') return;
    const grid = document.querySelector('#modal-panel .ctl-grid');
    if (!grid || document.getElementById('wx183-model')) return;
    for (const [flag, label, hint, id] of ROWS) {
      const sp = document.createElement('span'); sp.className = 'gfx-label'; sp.textContent = label + ' ';
      const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = hint; sp.appendChild(sm);
      const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = id; b.type = 'button'; b.setAttribute('aria-label', label);
      const sync = () => { const on1 = GFX[flag] !== false && (flag !== 'weatherFx' || GFX[flag] === true); b.textContent = on1 ? 'On' : 'Off'; b.setAttribute('aria-pressed', on1 ? 'true' : 'false'); b.classList.toggle('sel', on1); };
      b.onclick = () => { setFlag(flag, !(GFX[flag] !== false && (flag !== 'weatherFx' || GFX[flag] === true))); sync(); };
      sync(); grid.appendChild(sp); grid.appendChild(b);
    }
  }
  if (typeof renderAccessibilityMenu === 'function') {
    const _acc = renderAccessibilityMenu;
    // eslint-disable-next-line no-global-assign
    renderAccessibilityMenu = function () { const r = _acc.apply(this, arguments); try { appendRows(); } catch (e) { warnOnce('options rows', e); } return r; };
  }

  return {
    ROWS, setFlag, stored,
    REGIONS, REGION_OF, BOOK, TEXTS, SAY, WORDS, on, fx, at, here, forecast, regionOf, windVec, across, register, own, hudLine, hudSky, hudWind,
    left, keep, keepFrac, say, flicker, boltGap, thunderDelay, tickLook, stateOf,
    _model: model, _sky: sky, _clear() { cache.clear(); histCache.clear(); hereF = { map: null, day: -1, min: -1, held: '', w: null }; leftF = { k: '', v: 3 }; },
  };
})();
if (typeof window !== 'undefined') window.WEATHER183 = W183_;
if (typeof module !== 'undefined' && module.exports) module.exports = W183_;
