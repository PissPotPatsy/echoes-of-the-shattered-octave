// Pictures of the dungeons under the cities, Cinematic, 1280 x 800.
//   PREVIEW_URL=... tools/dev/one-browser.sh timeout 600 node tools/dev/shots227.js OUTDIR VIEWS.json [name ...]
// VIEWS.json: [{ name, dungeon: 'wall', at: [x, y, degrees, pitch], flags: ['hung1'], wait: seconds, clock: seconds, film: frames, step: seconds }]
// With format 2 in js/mods.js the pack is installed and entered as a player does it; --raw builds the map straight from the dungeon file (while the loader is
// not ready), with its things, people and air, and no rules.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const args = process.argv.slice(2), RAW = args.includes('--raw'), [OUT, LIST, ...ONLY] = args.filter((a) => !a.startsWith('--')), ROOT = path.join(__dirname, '..', '..');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const views = JSON.parse(fs.readFileSync(LIST, 'utf8')).filter((v) => !ONLY.length || ONLY.some((o) => v.name.startsWith(o)));
  const F = await import(pathToFileURL(path.join(ROOT, 'tools', 'cymatic', 'furnish.mjs')).href), packs = {}; for (const p of F.PACKS) { try { packs[p.id] = (await F.packOf(p)).mod; } catch (e) { /* not written yet */ } }
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message)); page.on('console', (m) => { if (m.type() === 'error' || /227|mods|lived160/.test(m.text())) console.log('[console]', m.text().slice(0, 300)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto(process.env.PREVIEW_URL + '/?nosw=1', { timeout: 600000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (s) => page.locator(s).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(600);
  await page.evaluate(({ packs, RAW }) => {
    window.requestAnimationFrame = () => 0; closeModal(); hide('#event'); G.state = 'play'; PRESETS.apply('cinematic'); R3D.setMode('on', { noSave: true });
    const pin = (fn) => { const rn = Math.random; let sd = 11; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = rn; } };
    window.S7 = {
      raw(mod, md) {
        const F = {}, on = (c) => !c || ((!c.flag || !!F[c.flag] === (c.is !== false)) && (c.all || []).every(on) && (!c.atLeast || c.atLeast.of.filter((f) => F[f]).length >= c.atLeast.n)); S7.F = F; S7.on = on; MODS.on = on;
        const id = 'mod:' + mod.id + ':' + md.id; let s = [1, 1]; md.rows.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) s = [x, y]; });
        const m = new GameMap(id, md.name, md.w, md.h, { floor: md.floor, ceil: md.ceil, fogDist: md.fog, ambient: md.ambient, music: md.music, spawn: { x: s[0] + 0.5, y: s[1] + 0.5, dir: 0 }, floorTextures: md.floor2 ? [md.floor, md.floor2.tex] : null });
        if (md.floor2) for (const [a, b, c, d] of md.floor2.rects) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) m.setFloor(x, y, 1);
        md.rows.forEach((r, y) => { for (let x = 0; x < md.w; x++) { const ch = r[x]; if (ch >= '1' && ch <= '8') m.set(x, y, WALL(md.walls[+ch - 1])); else if (ch === 'X') m.set(x, y, DOOR({ label: 'out' })); } });
        m.modded = mod.id; for (const n of mod.npcs || []) NPCS['mod:' + mod.id + ':' + n.id] = { name: n.name, sprite: n.sprite, portrait: n.portrait, greet: { polite: n.greet, normal: n.greet, blunt: n.greet }, topics: {} };
        for (const e of md.entities) { const o = { _if: e.if || null }; let q; if (e.kind === 'prop') { if (!Engine.sprites[e.sprite]) { console.log('mods: no picture ' + e.sprite); continue; } m.deco(e.sprite, e.x, e.y, Object.assign(o, { solid: e.solid !== false }, e.scale ? { scale: e.scale } : {}, e.glow ? { glow: e.glow } : {}, e.label ? { label: e.label } : {}, e.voice ? { voice: e.voice } : {})); } else if (e.kind === 'npc') { m.npc('mod:' + mod.id + ':' + e.npc, e.x, e.y, Object.assign(o, { facing: (e.face || 0) * Math.PI / 180 })); q = m.entities[m.entities.length - 1]; if (e.pose === 'sit') { try { q.sprite = LIVED160.seatedSprite(q.sprite) || q.sprite; } catch (err) { console.log('mods: seated ' + err.message); } } } else if (e.kind === 'item') m.item(e.item, e.x, e.y); }
        if (md.room) LIVED160.ROOMS[id] = Object.assign({ own: true }, md.room);
        G.maps[id] = m; return id;
      },
      enter(d, flags) {
        if (G.mapId && G.mapId.indexOf('mod:') === 0) { try { MODS.leave(); } catch (e) { loadMap('oakhaven'); } } AIR227.leave();
        const mod = Object.values(packs).find((p) => p.maps.some((m) => m.id === d)), md = mod.maps.find((m) => m.id === d); G.tod = 0.5; G.player.hp = G.player.hpMax; G.state = 'play';
        for (const k of Object.keys(G.flags)) if (k.indexOf('mod:') === 0) delete G.flags[k];
        if (RAW) { const id = S7.raw(mod, md); for (const f of flags || []) S7.F[f] = true; loadMap(id); for (const e of G.ents) if (e._if) e.hidden = !S7.on(e._if); AIR227.enter(G.map, { mod: mod.id, air: md.air, swell: md.swell }); }
        else { const r = MODS.install(JSON.stringify(mod)); if (!r.ok) return console.log('mods: refused ' + r.errors.slice(0, 4).join(' | ')); for (const f of flags || []) G.flags[MODS.flagKey(mod.id, f)] = true; const e = MODS.enter(mod.id, d, { fresh: true }); if (!e.ok) console.log('mods: ' + e.why); }
        G.fadeT = 0;
      },
      step(sec) { for (let i = 0, n = Math.round(sec / 0.05); i < n; i++) { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; const c = Engine.cam, k = [c.x, c.y, c.dir]; pin(() => update(0.05)); if (RAW) AIR227.tick(0.05); [c.x, c.y, c.dir] = k; } },
      place(x, y, deg, a) { const c = Engine.cam; c.x = x; c.y = y; c.dir = deg * Math.PI / 180; c.pitch = 0; G.vel.x = G.vel.y = 0; R3D.camera.setAngle(a || 0); },
      frame(keep) { G.state = 'play'; try { closeModal(); hide('#event'); } catch (e) { /* none */ } if (!keep) { const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; } pin(() => render()); pin(() => render()); pin(() => render()); },
    };
  }, { packs, RAW });
  let was = '';
  for (const v of views) {
    const key = v.dungeon + '|' + (v.flags || []).join(); if (key !== was || v.fresh) { await page.evaluate(([d, f]) => S7.enter(d, f), [v.dungeon, v.flags]); was = key; }
    const [x, y, d, a] = v.at; await page.evaluate((q) => { S7.place(...q); }, [x, y, d, a || 0]); await page.evaluate((s) => S7.step(s), v.wait || 0.2);
    if (v.clock !== undefined) await page.evaluate((c) => { for (let i = 0; i < 4000 && (AIR227.S.clock < c); i++) { AIR227.tick(0.05); } }, v.clock);
    await page.evaluate((q) => { S7.place(...q); }, [x, y, d, a || 0]);
    for (let i = 0; i < 4; i++) { await page.waitForTimeout(60); await page.evaluate((k) => S7.frame(k), !!v.words); }
    const clip = await page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((q) => q.offsetWidth > 300).sort((p, q) => q.offsetWidth * q.offsetHeight - p.offsetWidth * p.offsetHeight)[0].getBoundingClientRect(); return { x: c.x, y: c.y, width: c.width, height: c.height }; });
    for (let n = 0; n < (v.film || 1); n++) { if (n) { await page.evaluate((s) => { S7.step(s); S7.frame(true); }, v.step || 0.2); } await page.screenshot({ path: path.join(OUT, v.film ? `${v.name}-${String(n).padStart(3, '0')}.jpg` : `${v.name}.jpg`), type: 'jpeg', quality: 86, clip }); }
    console.log(v.name, process.env.WHY ? JSON.stringify(await page.evaluate(() => ({ st: AIR227.S.on, same: AIR227.S.map === G.map, sw: AIR227.swell(), n: PROPS227B.build(G.map, Engine.cam).length / 9, preset: GFX.preset, passes: R3D.passes().map((q) => q.name).join(), modded: G.map.modded, ents: G.ents.filter((e) => e.kind === 'npc' && !e.hidden).map((e) => [e.sprite, e.x.toFixed(1), e.y.toFixed(1), e.scale, e.animLift, e.animSY]) }))) : '');
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
