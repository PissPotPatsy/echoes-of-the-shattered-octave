// Phase 182: each place dresses its own (8 Dec 2026). The owner: "Not every place of course has the same people and some
// places that look wildly different from one another should have people that dress different as well."
//   PREVIEW_URL=http://127.0.0.1:39487 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/dress182.test.js
// Static: loaded once, before js/mast123.js (the last script); node --check; no Math.random; every line has its French;
// lived160's Oakhaven women are looks that exist (the p60_woman_a/b fix); people148's kit asks DRESS182 for a figure given
// no look. Browser: the switch is on in Cinematic and off in Original; every look paints; at every place, by day, dusk
// and night, at each story stage: no lead coat of the Watch outside the Rift (the worst sharing of the audit), every
// re-dressed crowd figure wears its region's clothes (travellers their home's), named people keep their pictures, the
// same person wears the same clothes on two loads; Oakhaven's sitters are seated in Oakhaven's looks; the Grafters wear the
// book's masks; nothing uses Math.random; nothing is saved; off, every person is put back (the Watch's pair at Cantabile
// again: the game exactly as before), on again, re-dressed; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const html = read('index.html'), src = read('js/dress182.js');
const tags = [...html.matchAll(/<script src="(js\/[^"?]+)/g)].map((m) => m[1]);
check((html.match(/js\/dress182\.js\?v=\d+/g) || []).length === 1 && tags.indexOf('js/dress182.js') > tags.indexOf('js/lived160.js') && tags[tags.length - 1] === 'js/mast123.js', 'index.html loads js/dress182.js once, after js/lived160.js, and js/mast123.js stays the last script');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/dress182.js')]); } catch (e) { ok = false; }
check(ok && !/Math\.random/.test(src.replace(/\/\/.*$/gm, '')), 'node --check, and no Math.random');
const fr = new Map(read('tools/i18n/p182-dress.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length === 2 && T.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + T.length + ')');
check(!/p60_woman_[ab]/.test(read('js/lived160.js').replace(/\/\/.*$/gm, '').replace(/\(Phase 182[^)]*\)/g, '')), 'lived160 names Oakhaven\'s women by the looks life60 paints (p60_wom_a/b), not p60_woman_a/b');
check(/DRESS182\.kitLook/.test(read('js/people148.js')), 'people148\'s kit asks DRESS182 for a figure given no look');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { let s = 182; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39487') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof DRESS182 !== 'undefined' && G.state === 'title', null, { timeout: 600000, polling: 500 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Dress Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, D = DRESS182;
      PRESETS.apply('original'); o.offOriginal = GFX.dress182 === false;
      PRESETS.apply('cinematic'); o.onCinematic = GFX.dress182 !== false;
      // every look paints, and painting uses no random number
      let calls = 0; const rn = Math.random; Math.random = function () { calls++; return rn(); };
      o.painted = D.paintAll(); o.looks = Object.keys(D.L).length + 1;
      Math.random = rn; o.paintRandom = calls;
      const RIFTLOOK = /^(p148_t\d|p148_(pail|loaf|slate|rammer|crate)|p100_tr_[a-d])(_l160s\d)?$/;
      const base = (s) => String(s || '').replace(/_l160s\d$/, '');
      const flags0 = JSON.parse(JSON.stringify(G.flags));
      const STAGES = [['reach', {}], ['part3', { greening: true, escaped: true, part3: true }], ['part4', { greening: true, escaped: true, part3: true, part4: true }]];
      const sweep = () => {
        const seen = {}, bad = { rift: [], region: [] };
        for (const [st, fl] of STAGES) {
          G.flags = Object.assign(JSON.parse(JSON.stringify(flags0)), fl);
          for (const id of Object.keys(G.maps)) {
            const m = G.maps[id]; if (!m || !m.spawn) continue;
            for (const h of [11, 19.5, 23]) {
              G.tod = h / 24; G.day = 2;
              try { G.state = 'paused'; loadMap(id, { x: m.spawn.x, y: m.spawn.y, dir: 0 }); G.state = 'play';
                calls = 0; Math.random = function () { calls++; return rn(); };
                const before = calls; D.apply(G.map, true); o.applyRandom = (o.applyRandom || 0) + (calls - before); Math.random = rn;
                for (let k = 0; k < 6; k++) { G.state = 'play'; G.tod = h / 24 + k * 0.004; if (G.player) G.player.hp = G.player.hpMax; G.dead = false; update(0.25); }
                try { closeModal(); hide('#event'); } catch (x) { /* none */ }
              } catch (e) { continue; }
              if (G.mapId !== id) continue;
              const R = D.regionOf(id);
              m.entities.forEach((e, i) => {
                if (!e || e.kind !== 'npc' || e.hidden || !e.sprite) return;
                const hx = e.homeX != null ? e.homeX : e.x, hy = e.homeY != null ? e.homeY : e.y;
                seen[st + '|' + id + '|' + h + '|' + (e._p148 ? e._p148.k : '') + ':' + hx.toFixed(1) + ',' + hy.toFixed(1) + '|' + (e.id || '')] = e.sprite;
                if (R !== 'NW' && R !== 'RZ' && RIFTLOOK.test(e.sprite)) bad.rift.push(id + ':' + e.id + ':' + e.sprite);
                if (!e._d182 || !D.CROWD_ID.test(e.id || '')) return;
                const RR = D.regionFor(id, e.id, e), P = D.POOL[RR], b = base(e.sprite), kind = D.KIND[b];
                if (!P || !kind) return;
                const lists = [].concat(P.m || [], P.w || [], P.c || [], P.h || []);
                if (!lists.includes(b) && !(P.keep && P.keep.test(b))) bad.region.push(id + ':' + e.id + ':' + b + '@' + RR);
              });
            }
          }
        }
        G.flags = JSON.parse(JSON.stringify(flags0));
        return { seen, bad };
      };
      const A = sweep();
      o.riftOutside = A.bad.rift.slice(0, 8); o.nRift = A.bad.rift.length;
      o.wrongRegion = A.bad.region.slice(0, 8); o.nWrong = A.bad.region.length;
      o.redressed = Object.values(A.seen).filter((s) => /^d182_/.test(s)).length;
      const B = sweep();
      const keys = Object.keys(A.seen).filter((k) => k in B.seen);
      o.sameTwice = keys.length > 500 && keys.filter((k) => /^d182_/.test(A.seen[k])).every((k) => base(A.seen[k]) === base(B.seen[k]));
      o.diffTwice = keys.filter((k) => /^d182_/.test(A.seen[k]) && base(A.seen[k]) !== base(B.seen[k])).slice(0, 4).map((k) => k + '=' + A.seen[k] + '/' + B.seen[k]);
      // named people keep their pictures: the off sweep's named sprites equal the on sweep's
      GFX.dress182 = false; GFX.changed(); D.sync();
      const C = sweep();
      const named = Object.keys(C.seen).filter((k) => { const id = k.split('|')[4]; return id && !D.CROWD_ID.test(id) && !/^p1[4-9]\d_/.test(id) && k in A.seen; });
      o.namedKept = named.length > 200 && named.every((k) => A.seen[k] === C.seen[k] || /^d182_grafter|_l160s/.test(A.seen[k]));
      o.namedBad = named.filter((k) => !(A.seen[k] === C.seen[k] || /_l160s/.test(A.seen[k]))).slice(0, 5).map((k) => k + '=' + A.seen[k] + '/' + C.seen[k]);
      o.offNoD182 = Object.values(C.seen).every((s) => !/^d182_/.test(s));
      // off is the game as before: the Watch's pair is back on the Lantern Yard (the default the switch corrects)
      G.tod = 11 / 24; G.day = 2; loadMap('cantabile_harbour', { x: G.maps.cantabile_harbour.spawn.x, y: G.maps.cantabile_harbour.spawn.y, dir: 0 }); update(0.2);
      o.offWatchAtYard = G.ents.filter((e) => e && e.kind === 'npc' && e.id === 'p157_yard' && !e.hidden && RIFTLOOK.test(e.sprite)).length;
      GFX.dress182 = true; GFX.changed(); D.sync();
      loadMap('cantabile_harbour', { x: G.maps.cantabile_harbour.spawn.x, y: G.maps.cantabile_harbour.spawn.y, dir: 0 }); update(0.2);
      o.onWatchAtYard = G.ents.filter((e) => e && e.kind === 'npc' && /^p157_/.test(e.id || '') && !e.hidden && RIFTLOOK.test(e.sprite)).length;
      o.onCantLooks = [...new Set(G.ents.filter((e) => e && e.kind === 'npc' && /^p157_|^p60_/.test(e.id || '') && !e.hidden).map((e) => base(e.sprite)))].sort();
      // Oakhaven's sitters are seated in Oakhaven's looks
      G.tod = 20 / 24; loadMap('tavern', { x: G.maps.tavern.spawn.x, y: G.maps.tavern.spawn.y, dir: 0 }); for (let k = 0; k < 8; k++) update(0.25);
      const sat = G.ents.filter((e) => e && e._l160p && /_l160s\d$/.test(e.sprite || ''));
      o.sitters = sat.length; o.sittersOak = sat.every((e) => D.POOL.OAK.m.concat(D.POOL.OAK.w).includes(base(e.sprite)) || !D.KIND[base(e.sprite)]);
      o.sitD182 = sat.filter((e) => /^d182_/.test(e.sprite)).length;
      // the Grafters (Rootday morning in the Hollow): the two who are not Rooke wear the book's masks
      G.day = 1; G.tod = 10 / 24; loadMap('p30_hollow', { x: G.maps.p30_hollow.spawn.x, y: G.maps.p30_hollow.spawn.y, dir: 0 }); update(0.2);
      const g = (k) => (G.map.entities.find((e) => e && e._p30 === k) || {}).sprite;
      o.grafters = [g('g0'), g('g1'), g('g2')].join(',');
      // nothing saved
      o.saveClean = !/d182_|_d182/.test(JSON.stringify(snapshotGame()));
      return o;
    });
    console.log(JSON.stringify(r).slice(0, 1600));
    check(r.offOriginal && r.onCinematic, 'the switch is off in the Original preset and on in Cinematic');
    check(r.painted === r.looks && r.paintRandom === 0, 'every look paints (' + r.painted + ' of ' + r.looks + '), with no random number');
    check(r.nRift === 0, 'no lead coat of the Watch is worn outside the Rift (found ' + r.nRift + ': ' + r.riftOutside.join(' ') + ')');
    check(r.nWrong === 0 && r.redressed > 300, 'every re-dressed crowd figure wears its own region\'s clothes, travellers their home\'s (' + r.redressed + ' re-dressed; wrong ' + r.nWrong + ': ' + r.wrongRegion.join(' ') + ')');
    check(r.sameTwice, 'the same person wears the same clothes on two loads (' + (r.diffTwice || []).join(' ') + ')');
    check(!r.applyRandom, 'the dressing pass uses no random number');
    check(r.namedKept, 'named people keep their own pictures (' + r.namedBad.join(' ') + ')');
    check(r.offNoD182 && r.offWatchAtYard >= 2, 'off, every person is put back: no new look anywhere, and the Lantern Yard\'s pair is the Watch\'s again (the game as before)');
    check(r.onWatchAtYard === 0 && r.onCantLooks.some((s) => /^d182_cant_/.test(s)) && !r.onCantLooks.some((s) => /^(townsman|townswoman|p60_)/.test(s)), 'on again: Port Cantabile\'s people wear Cantabile\'s clothes, not the Watch\'s or Oakhaven\'s (' + r.onCantLooks.join(' ') + ')');
    check(r.sitters >= 6 && r.sittersOak && r.sitD182 >= 1, 'the Boar\'s sitters are seated in Oakhaven\'s looks (' + r.sitters + ', ' + r.sitD182 + ' in the new ones)');
    check(r.grafters === 'rooke,d182_grafter,d182_grafter', 'the Grafters wear the book\'s masks; Rooke keeps his face (' + r.grafters + ')');
    check(r.saveClean, 'nothing is saved');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); }
  await browser.close();
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
