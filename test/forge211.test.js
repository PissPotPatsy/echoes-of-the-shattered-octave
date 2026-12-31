// test/forge211.test.js — Phase 211: the forge's sounds (js/forge211.js), the rope for the grapnel's line, the Reach's
// timber louder, and fewer calls in tune.
//   node test/forge211.test.js
//   PREVIEW_URL=http://127.0.0.1:3908 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/forge211.test.js
// Seams: the Forge, Enchanting & Brewing panel's buttons (#cr-rep, #cr-whet, [data-brew]) and its opening (useDeco on the
// forge), FORGE211.stats, FOLEY209.stats (what sounded), Audio_.sfx (the old sounds, which stand only until the
// recordings are decoded).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let passes = 0, fails = 0;
const check = (c, label) => { if (c) { passes++; console.log('PASS ' + label); } else { fails++; console.log('FAIL ' + label); } };
const src = fs.readFileSync(path.join(ROOT, 'js', 'forge211.js'), 'utf8');
const up = fs.readFileSync(path.join(ROOT, 'js', 'upgrades.js'), 'utf8');
const fol = fs.readFileSync(path.join(ROOT, 'js', 'foley209.js'), 'utf8');
const CL = require(path.join(ROOT, 'js', 'foley209-clips.js'));
check(['anvil', 'quench', 'bellows', 'whet', 'brew', 'pour'].every((g) => (CL[g] || []).length >= 1), 'the forge has its recordings: anvil ' + CL.anvil.length + ', quench ' + CL.quench.length + ', bellows ' + CL.bellows.length + ', whetstone ' + CL.whet.length + ', brewing ' + CL.brew.length + ' and the pour');
check(/FORGE211\.repair\(\)\)\) Audio_\.sfx\.hit\(\{ metal: true \}, \{ blunt: true \}\)/.test(up) && /FORGE211\.whet\(\)\)\) Audio_\.sfx\.swing\(\)/.test(up) && /FORGE211\.brew\(\)\)\) Audio_\.sfx\.pickup\(\)/.test(up), 'Repair, the whetstone and brewing sound the forge, and the old sound only when it cannot');
check(!/Math\.random/.test(src.replace(/\/\/.*$/gm, '')), 'js/forge211.js draws no random numbers');
check(/0\.1 \* k \* a \* gain/.test(fol), 'the Reach\'s timber rings twice as loud (the owner: "make it louder")');
{ const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), tags = [...html.matchAll(/<script src="js\/([^"?]+)/g)].map((m) => m[1]);
  check(tags.indexOf('forge211.js') > tags.indexOf('upgrades.js') && tags.indexOf('forge211.js') > tags.indexOf('foley209.js') && tags[tags.length - 1] === 'mast123.js', 'js/forge211.js loads after the forge and the recordings, and js/mast123.js stays last'); }

(async () => {
  if (process.env.PREVIEW_URL) {
    const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
    const page = await (await browser.newContext()).newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    try {
      await page.goto(process.env.PREVIEW_URL + '/index.html?nosw=1');
      await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 180000 });
      const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
      await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
      for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
      await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 60000 });
      const r = await page.evaluate(async () => {
        const wait = (ms) => new Promise((res) => setTimeout(res, ms)), out = {};
        closeModal(); hide('#event'); Audio_.init(); await Audio_.ctx.resume();
        // arriving in Oakhaven, where Jabez's anvil stands, fetches the forge's recordings
        const w0 = FORGE211.stats().warmed; loadMap('oakhaven'); closeModal(); hide('#event'); G.state = 'play';
        out.warmed = FORGE211.stats().warmed - w0; out.hasForge = FORGE211.hasForge({ ents: G.ents });
        for (let i = 0; i < 120 && !FORGE211.GROUPS.every((g) => FOLEY209.ready(g)); i++) await wait(250);
        out.ready = FORGE211.GROUPS.filter((g) => !FOLEY209.ready(g));
        // the old sounds, counted: they must not sound once the recordings can
        const old = { hit: 0, swing: 0, pickup: 0 };
        for (const k of Object.keys(old)) { const f = Audio_.sfx[k]; Audio_.sfx[k] = function () { old[k]++; return f.apply(this, arguments); }; }
        let draws = 0; const rr = Math.random; Math.random = function () { if (/forge211|foley209/.test(new Error().stack || '')) draws++; return rr(); };
        // open the forge at Jabez's anvil: the bellows
        const anvil = G.ents.find((e) => e.use === 'house_forge');
        // away from it, the panel opened from the pack (a herb, a shard) does not pump bellows in the open air
        const oa = FORGE211.stats().opened; renderCrafting(); out.awayOpened = FORGE211.stats().opened - oa; closeModal(); G.state = 'play';
        Engine.cam.x = anvil.x + 1; Engine.cam.y = anvil.y;
        const f0 = FOLEY209.stats().played, o0 = FORGE211.stats().opened;
        useDeco(anvil); out.panel = G.openPanel; out.opened = FORGE211.stats().opened - o0;
        await wait(1200); out.bellows = FOLEY209.stats().played - f0;
        // (Phase 230: nothing wears a weapon, so nothing is repaired) a shard set in a blade: the anvil, then the quench as its ring dies
        const p = G.player; ensurePlayerUpgrades(p); p.weapons = ['sword']; p.weapon = 0; G.give('shard', 1);
        renderCrafting(); out.reopened = FORGE211.stats().opened - o0;     // re-drawn, not opened: no second bellows
        const f1 = FOLEY209.stats().played; document.querySelector('[data-ench="1"]').click(); out.noRepair = !document.querySelector('#cr-rep');
        const after = FOLEY209.stats().played - f1; await wait(4200); out.repair = [after, FOLEY209.stats().played - f1];
        // the whetstone
        G.give('whetstone', 1); renderCrafting();
        const f2 = FOLEY209.stats().played; document.querySelector('#cr-whet').click(); out.whet = FOLEY209.stats().played - f2;
        // a brew: the pot bubbling, then poured
        G.give('herb_willow', 2); G.give('herb_reed', 2); renderCrafting();
        const f3 = FOLEY209.stats().played; document.querySelector('[data-brew="0"]').click();
        const b1 = FOLEY209.stats().played - f3; await wait(2600); out.brew = [b1, FOLEY209.stats().played - f3];
        Math.random = rr; out.draws = draws; out.old = old;
        // muted: nothing, and the old sound does not stand in either
        closeModal(); G.state = 'play'; Audio_.toggleMute(); const m0 = FOLEY209.stats().played; FORGE211.repair(); await wait(3500); out.mutedPlayed = FOLEY209.stats().played - m0; Audio_.toggleMute();
        // the rope: the grapnel's line
        for (let i = 0; i < 60 && !FOLEY209.ready('line'); i++) { FOLEY209.warm(['line']); await wait(200); }
        out.line = FOLEY209.play('line'); out.lineSrc = FOLEY209.CLIPS.line.length;
        return out;
      });
      check(r.hasForge && r.warmed >= 1 && r.ready.length === 0, 'arriving in Oakhaven fetches the forge\'s recordings, and they decode (' + (r.ready.join(', ') || 'all') + ')');
      check(r.panel === 'craft' && r.opened === 1 && r.bellows === 2, 'opening the forge at Jabez\'s anvil: two pulls of the bellows (' + r.bellows + ')');
      check(r.awayOpened === 0, 'opened away from the coals (from the pack), the forge panel pumps no bellows');
      check(r.reopened === 1, 'the panel re-drawn after an action does not pump the bellows again');
      check(r.repair[0] === 1 && r.repair[1] === 2 && r.old.hit === 0, 'Forge Repair: the hammer on the anvil, then the quench as its ring dies (' + r.repair.join(' then ') + '), not the old hammer');
      check(r.whet === 1 && r.old.swing === 0, 'the whetstone: stone along the blade, not the old swing');
      check(r.brew[0] === 1 && r.brew[1] === 2 && r.old.pickup === 0, 'a brew: the pot bubbling, then poured (' + r.brew.join(' then ') + ')');
      check(r.draws === 0, 'the forge draws nothing from the game\'s random numbers (' + r.draws + ')');
      check(r.mutedPlayed === 0, 'muted, nothing sounds, the quench after it neither');
      check(r.line === true && r.lineSrc === 6, 'the grapnel\'s line plays the rope');
      check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    } finally { await browser.close(); }
  }
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
