// Phase 201: the pictures. Cinematic, 3D view; the live preset and R3D.active() are printed before every shot.
//   PREVIEW_URL=http://127.0.0.1:3902 tools/dev/one-browser.sh timeout 1500 node tools/dev/gear201/shots.js
// Writes PNGs to /tmp/p201/shots: icon sheets (every new piece's ICONS.PIX picture, by keeper), first-person pictures of
// weapons held, and the inventory's paper doll wearing two of the armour pieces.
'use strict';
const path = require('path'), fs = require('fs'); const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const OUT = process.env.OUT || '/tmp/p201/shots';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await page.addInitScript(() => { let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.__r3d21 = { automation: true, force: true }; try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'on', cap: 80 })); } catch (e) { /* none */ } });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3902') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 180000 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  const CLASS = +(process.env.CLASS || 0);
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await page.locator('.classlist button').nth(CLASS).dispatchEvent('click'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
  await page.evaluate(() => {
    GFX.illustratedScreens = false; PRESETS.apply('cinematic'); if (R3D.setMode) R3D.setMode('on');
    window.requestAnimationFrame = () => 0;
    window.CLEAN = () => { const n = document.querySelector('#msgs'); if (n) n.innerHTML = ''; const h = document.querySelector('#hint'); if (h) h.textContent = ''; };
    window.STEP = (ms) => { window.advanceTime(ms); CLEAN(); };
    for (const e of G.ents) if (e.kind === 'enemy') e.dead = e.hidden = true;
    G.tod = 0.45; G.fadeT = 0; if (typeof Weather !== 'undefined' && Weather.hold) Weather.hold('clear');
  });
  const settle = async () => { for (let k = 0; k < 6; k++) { await page.evaluate(() => { for (let i = 0; i < 4; i++) STEP(1000 / 60); }); await page.waitForTimeout(500); } };
  const live = async (name) => { const l = await page.evaluate(() => ({ preset: PRESETS.current(), r3d: !!(R3D.active && R3D.active()) })); console.log('shot', name, 'preset=' + l.preset, 'r3d=' + l.r3d); if (l.preset !== 'cinematic' || !l.r3d) { console.log('NOT Cinematic in the 3D view: ' + name); process.exitCode = 2; } };
  // ---- first-person: weapons held
  const held = (process.env.HELD || 'p201_fblade,p201_feltbell,p201_censerlock,p201_link,p201_clapper,p201_plough,p201_reed,p201_gaff,p201_tine,p201_hailer,p201_kegram,p201_mattock').split(',').filter(Boolean);
  for (const id of held) {
    await page.evaluate((id) => { const p = G.player; if (!p.weapons.includes(id)) p.weapons.push(id); p.weapon = p.weapons.indexOf(id); G.attack.t = 0; G.song.t = 0; }, id);
    await settle(); await live('fp-' + id);
    await page.screenshot({ path: path.join(OUT, 'fp-' + id + '.png'), clip: { x: 0, y: 0, width: 1280, height: 600 } });
  }
  // ---- the paper doll, wearing two of the pieces
  for (const [name, wearing, weapon] of [['doll-bellplate-mothhood', ['a_p201_bellplate', 'a_p201_mothhood'], 'p201_clapper'], ['doll-penance-pavise', ['a_p201_penance', 'a_p201_pavise', 'a_p201_mitts'], 'p201_bearersword'], ['doll-chalkhabit-rainhood', ['a_p201_chalkhabit', 'a_p201_rainhood', 'a_p201_leggings'], 'p201_tine']]) {
    await page.evaluate(([wearing, weapon]) => { const p = G.player; for (const k in p.armor) delete p.armor[k]; for (const id of wearing) { if (!G.has(id)) G.give(id); p.armor[ARMOR[id].slot] = id; } if (!p.weapons.includes(weapon)) p.weapons.push(weapon); p.weapon = p.weapons.indexOf(weapon); }, [wearing, weapon]);
    await settle(); await live(name);
    await page.evaluate(() => { if (typeof openInventory === 'function') openInventory(); else if (typeof renderInventory === 'function') renderInventory(); });
    await page.waitForTimeout(1500); await page.evaluate(() => { try { if (typeof CARD21 !== 'undefined' && CARD21.paintAll) CARD21.paintAll(); } catch (e) { /* painted lazily */ } }); await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    await page.evaluate(() => { try { closeModal(); } catch (e) { /* */ } const pn = document.querySelector('#panel'); if (pn && typeof hide === 'function') hide('#panel'); G.state = 'play'; });
  }
  // ---- icon sheets: every new piece's own ICONS.PIX picture, by keeper
  const groups = [['icons-1-reach', ['flint', 'note']], ['icons-2-heights', ['lamp', 'nineteen', 'sant', 'tally']], ['icons-3-rift', ['stray']], ['icons-4-roads', ['hiss', 'queen', 'dog', 'bell']]];
  for (const [name, ks] of groups) {
    await live(name);
    await page.evaluate((ks) => {
      const old = document.querySelector('#p201-sheet'); if (old) old.remove();
      const el = document.createElement('div'); el.id = 'p201-sheet'; el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#16161b;color:#ddd8cc;font:13px/1.25 Georgia,serif;padding:14px 18px;box-sizing:border-box;overflow:hidden';
      const CALL = { blade: 'Glass-Hand', cantor: 'Cantor', corsair: 'Corsair', archivist: 'Clerk', penitent: 'Penitent', quarry: 'Quarry-Hand' };
      let h = '';
      for (const k of ks) {
        const K = GEAR201.KEEPERS[k];
        h += '<div style="margin:0 0 6px"><div style="color:#efe9da;font-size:16px;margin:2px 0 4px">' + K.set + (K.proposed ? ' <span style="color:#d9a05a">[PROPOSED]</span>' : '') + '</div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px 10px">';
        for (const c of GEAR201.CALLINGS) {
          h += '<div><div style="color:#8d887c;font-size:11px;text-transform:uppercase;letter-spacing:1px">' + CALL[c] + '</div>';
          for (const id of K.pairs[c]) {
            const w = GEAR201.WEAPON_DEFS[id], a = GEAR201.ARMOR_DEFS[id], item = w ? 'w_' + id : id, nm = (w || a || WEAPONS[id] || ARMOR[id]).name, isNew = !!(w || a);
            h += '<div style="display:flex;align-items:center;gap:6px;margin:2px 0"><img src="' + ICONS.url(typeof ITEMS[item] !== 'undefined' ? item : (WEAPONS[id] ? 'w_' + id : id)) + '" style="width:' + (ks.length > 2 ? 44 : 64) + 'px;height:' + (ks.length > 2 ? 44 : 64) + 'px;image-rendering:pixelated;background:radial-gradient(#2b2b33,#1d1d23);border:1px solid ' + (isNew ? '#3a3a44' : '#3f5a34') + ';border-radius:4px"><span style="color:' + (isNew ? '#f2e7c9' : '#9fc08a') + '">' + nm + (isNew ? '' : K.own.includes(id) ? ' (already left)' : ' (the place\'s own)') + '</span></div>';
          }
          h += '</div>';
        }
        h += '</div></div>';
      }
      el.innerHTML = h; document.body.appendChild(el);
    }, ks);
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
  }
  await page.evaluate(() => { const old = document.querySelector('#p201-sheet'); if (old) old.remove(); });
  if (errs.length) console.log('page errors:', errs.slice(0, 4).join(' | '));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
