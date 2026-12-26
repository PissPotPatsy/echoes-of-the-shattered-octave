// Phase 182 (dress by region), Stage A: the audit. Loads every map in the game at each story stage, by day, at dusk and
// at night, lets the people of the place come in, and lists every person's sprite (npc entities, LIVED160's sitters,
// LIFE155's travellers, the p148/p150/p156/p157/p159 crowds). Also reads the static look pools (LIVED160.ROLES[].looks,
// LIFE155.J[].who). Writes raw JSON; tools/dev/dress182-table.js groups it by region into army/P182-DRESS/AUDIT.md.
//   PREVIEW_URL=http://127.0.0.1:39487 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright \
//     tools/dev/browser.sh node tools/dev/dress182-audit.js [OUT.json]
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', '..', 'army', 'P182-DRESS', 'audit.json');
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(1800000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.addInitScript(() => { let s = 182; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39487') + '/?nosw=1', { timeout: 600000 });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof LIFE155 !== 'undefined' && typeof LIVED160 !== 'undefined' && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Dress Audit'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip');
  await page.waitForFunction(() => G.state === 'play');
  const r = await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const out = { maps: {}, graph: {}, roles: {}, journeys: [], stages: {} };
    for (const [id, m] of Object.entries(G.maps)) {
      if (!m) continue;
      out.maps[id] = { name: m.name || '', w: m.w, h: m.h, outdoor: !m.ceil && !m.interior, seen: {} };
      if (m.cells) m.cells.forEach((c) => { if (c && c.portal) (out.graph[id] = out.graph[id] || []).includes(c.portal.map) || out.graph[id].push(c.portal.map); });
    }
    for (const [room, role] of Object.entries(LIVED160.ROLES || {})) {
      const walk = (k, ro) => { if (ro && Array.isArray(ro.looks)) out.roles[room + (k ? '.' + k : '')] = { looks: ro.looks.slice(), id: ro.id || '' }; if (ro) for (const kk of Object.keys(ro)) if (ro[kk] && typeof ro[kk] === 'object' && !Array.isArray(ro[kk]) && ro[kk].looks) walk((k ? k + '.' : '') + kk, ro[kk]); };
      walk('', role);
    }
    for (const j of LIFE155.J || []) out.journeys.push({ key: j.key, home: j.home, dest: j.dest, who: (j.who || []).flat ? (j.who || []).flat(3) : j.who, id: j.id || '' });
    const flags0 = JSON.parse(JSON.stringify(G.flags));
    const STAGES = [
      ['reach', {}],
      ['part3', { greening: true, escaped: true, part3: true }],
      ['part4', { greening: true, escaped: true, part3: true, part4: true }],
    ];
    for (const [st, fl] of STAGES) {
      G.flags = Object.assign(JSON.parse(JSON.stringify(flags0)), fl);
      let n = 0;
      for (const id of Object.keys(out.maps)) {
        const m = G.maps[id]; if (!m || !m.spawn) continue;
        for (const h of [11, 19.5, 23]) {
          G.tod = h / 24; G.day = 2;
          try { G.state = 'paused'; loadMap(id, { x: m.spawn.x, y: m.spawn.y, dir: 0 }); G.state = 'play'; G.tod = h / 24;
            for (let k = 0; k < 6; k++) { G.state = 'play'; G.tod = h / 24 + k * 0.004; if (G.player) G.player.hp = G.player.hpMax; G.dead = false; update(0.25); }
            try { closeModal(); hide('#event'); } catch (x) { /* none */ }
          } catch (e) { out.maps[id].err = e.message; continue; }
          const at = G.mapId; if (at !== id) { out.maps[id].moved = at; continue; }
          for (const e of m.entities) {
            if (!e || e.kind !== 'npc' || e.hidden || !e.sprite) continue;
            const src = e._l160p ? 'lived160' : e._p155 ? 'life155' : (e._p148 || /^p14[89]_|^p15[0-2]_/.test(e.id || '')) ? 'p148' : /^p156_/.test(e.id || '') ? 'p156' : /^p157_/.test(e.id || '') ? 'p157' : /^p159_/.test(e.id || '') ? 'p159' : e.transient ? 'transient' : 'map';
            const key = e.sprite;
            const s = out.maps[id].seen[key] = out.maps[id].seen[key] || { n: 0, ids: [], src: [], stages: [], named: false };
            s.n++;
            if (!s.ids.includes(e.id || '')) s.ids.push(e.id || '');
            if (!s.src.includes(src)) s.src.push(src);
            if (!s.stages.includes(st)) s.stages.push(st);
            if (typeof NPCS !== 'undefined' && NPCS[e.id] && NPCS[e.id].name && !e.transient && !/^p1[4-8]\d_/.test(e.id || '')) s.named = true;
          }
          n++;
        }
      }
      out.stages[st] = n;
    }
    G.flags = flags0;
    // the sprites themselves: size, so the table can say which are painted people
    out.sprites = {};
    const used = new Set(); for (const m of Object.values(out.maps)) for (const k of Object.keys(m.seen)) used.add(k);
    for (const r of Object.values(out.roles)) r.looks.forEach((k) => used.add(k));
    for (const k of used) { const s = Engine.sprites[k]; out.sprites[k] = s ? [s.w, s.h] : null; }
    return out;
  });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(r, null, 1));
  console.log('maps', Object.keys(r.maps).length, 'stages', JSON.stringify(r.stages), 'wrote', OUT);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
