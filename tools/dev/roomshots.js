// Pictures of lived-in rooms with the camera chosen for you (any phase).
// 1280 x 800 JPEG q 85, Cinematic preset, 3D renderer on.
//
//   PREVIEW_URL=http://127.0.0.1:39471 tools/dev/browser.sh node tools/dev/roomshots.js OUTDIR PREFIX [opts] room ...
//
// A room is `mapId[@hour][:film]`:
//   tavern            a wide view at 19:00, the camera picked by scoring every standing spot
//   tavern@9          the same at 09:00
//   tavern@17:film    80 frames, 0.35 s apart, of people coming and going (then: python3 tools/dev/mkgif.py DIR)
// Options:
//   --flags part3=1,kestrel=1   story flags set on G.flags before loading (story order gates)
//   --day N                     the day (default 2)
//   --dump                      print each room's grid, entities and pieces instead of pictures
//   --classic                   also take the wide view with the 3D renderer off
//   --near                      also take a close view at eye height of the nearest sitter
//   --window                    also take a view of the room's first window (Phase 162), from two cells in front of it
//   --at x,y,dir[,pitch]        put the camera here instead of picking (an outdoor map, a view the picker cannot find)
//   --pre 'js'                  run this in the page before the rooms are loaded (to show a variant for a ruling)
//
// The camera picker: every walkable spot at least 0.45 from furniture, 24 directions; a spot scores the
// pieces, sitters and the hearth it sees within 60 degrees and 1.2 to 7 cells with a clear line, loses for
// anything closer than 0.9 in front (a wall or a person in the face), and gains a little with its back to a
// wall (it sees the whole room). The chosen spot is printed, so a hand-made view can start from it.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const OUT = args.shift(), PRE = args.shift();
if (!OUT || !PRE) { console.error('usage: roomshots.js OUTDIR PREFIX [--flags a=1,b=2] [--day N] [--dump] [--classic] [--near] room[@hour][:film] ...'); process.exit(2); }
const opt = { flags: {}, day: 2, dump: false, classic: false, near: false, window: false, at: null, pre: '' };
const rooms = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--flags') { for (const kv of String(args[++i] || '').split(',')) { const [k, v] = kv.split('='); if (k) opt.flags[k] = v === undefined ? 1 : isNaN(+v) ? v : +v; } }
  else if (a === '--day') opt.day = +args[++i] || 2;
  else if (a === '--dump') opt.dump = true;
  else if (a === '--classic') opt.classic = true;
  else if (a === '--near') opt.near = true;
  else if (a === '--window') opt.window = true;
  else if (a === '--pre') opt.pre = String(args[++i] || '');
  else if (a === '--at') { const v = String(args[++i] || '').split(',').map(Number); if (v.length >= 3 && v.every(Number.isFinite)) opt.at = { x: v[0], y: v[1], dir: v[2], pitch: v[3] || 0.06 }; }
  else { const m = /^([a-z0-9_]+)(?:@([\d.]+))?(?::(film))?$/.exec(a); if (m) rooms.push({ id: m[1], h: m[2] ? +m[2] : 19, film: !!m[3] }); else console.error('skipped', a); }
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.setDefaultTimeout(900000);
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text().slice(0, 400)); });
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39471') + '/?nosw=1', { timeout: 600000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForTimeout(600);
  await page.evaluate((opt) => {
    window.requestAnimationFrame = () => 0;
    closeModal(); hide('#event'); G.state = 'play';
    PRESETS.apply('cinematic');
    R3D.setMode('on', { noSave: true });
    Object.assign(G.flags, opt.flags);
    if (opt.pre) (0, eval)(opt.pre);
    const pin = (fn) => { const rn = Math.random; let sd = 11; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = rn; } };
    window.SH = {
      at(map, h) {
        G.dead = false; try { hide('#death'); } catch (e) { /* none */ } if (G.player) G.player.hp = G.player.hpMax;
        Object.assign(G.flags, opt.flags);
        G.state = 'paused'; G.day = opt.day; G.tod = h / 24; loadMap(map); G.fadeT = 0; G.tod = h / 24; G.day = opt.day;
        Engine.cam.pitch = 0; Engine.cam.bob = 0; G.vel.x = G.vel.y = 0; try { Weather.hold('clear'); } catch (e) { /* none */ }
        G.state = 'play';
      },
      step(n) { for (let i = 0; i < n; i++) { G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; pin(() => update(0.05)); } },
      wait(sec) { for (let i = 0; i < Math.round(sec / 0.05); i++) { const t = G.tod; SH.step(1); G.tod = t; } },
      place(x, y, dir, a) { const c = Engine.cam; c.x = x; c.y = y; c.dir = dir; c.pitch = 0; G.vel.x = G.vel.y = 0; if (R3D.mode && R3D.mode() !== 'off' && R3D.camera) R3D.camera.setAngle(a || 0); else c.pitch = Math.min(110, 242.42 * Math.tan(a || 0)); },
      frame() { G.state = 'play'; try { closeModal(); hide('#event'); } catch (e) { /* none */ } const m = document.querySelector('#msgs'); if (m) m.innerHTML = ''; pin(() => render()); pin(() => render()); pin(() => render()); },
      // things worth seeing: 3D pieces, sitters, the hearth (weighted)
      targets() {
        const m = G.map, L = m._l160, out = [];
        if (L) for (const p of L.pieces) out.push({ x: p.x, y: p.y, r: Math.max(0.25, (p.len || 0.6) / 2), w: p.t === 'hearth' ? 4 : p.t === 'table' ? 2 : p.t === 'bar' || p.t === 'counter' ? 2 : 1 });
        for (const e of m.entities) if (e && (e.kind === 'npc' || e._l160p || e._p148)) out.push({ x: e.x, y: e.y, r: 0.3, w: e._l160p && e._l160p.state === 'sit' ? 3 : 2, body: 1 });
        if (!out.length) for (const e of m.entities) if (e && e.sprite) out.push({ x: e.x, y: e.y, r: 0.3, w: 1 });
        return out.filter((t) => Number.isFinite(t.x) && Number.isFinite(t.y));
      },
      pick() {
        const m = G.map, T = SH.targets(), wall = (x, y) => { const i = x | 0, j = y | 0; return i < 0 || j < 0 || i >= m.w || j >= m.h || m.isBlocked(i, j) || (m.get(i, j) && !m.get(i, j).door && m.get(i, j).top == null); };
        const los = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 0.15); for (let k = 1; k < n; k++) { const t = k / n; if (wall(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false; } return true; };
        let best = null;
        for (let j = 1; j < m.h - 1; j++) for (let i = 1; i < m.w - 1; i++) for (const ox of [0.3, 0.7]) for (const oy of [0.3, 0.7]) {
          const x = i + ox, y = j + oy; if (wall(x, y)) continue;
          if (T.some((t) => Math.hypot(t.x - x, t.y - y) < t.r + 0.45)) continue;
          for (let a = 0; a < 24; a++) {
            const dir = (a / 24) * Math.PI * 2 - Math.PI, cx = Math.cos(dir), cy = Math.sin(dir);
            let s = 0, sit = 0;
            for (const t of T) {
              const dx = t.x - x, dy = t.y - y, d = Math.hypot(dx, dy); if (d < 0.01) continue;
              const ang = Math.acos(Math.max(-1, Math.min(1, (dx * cx + dy * cy) / d)));
              if (ang > 0.52) continue;
              if (d < 0.9) { s -= 6; continue; }
              if (d > 7 || !los(x, y, t.x, t.y)) continue;
              s += t.w * (1 - ang / 1.2) * (d < 1.6 ? 0.6 : 1); if (t.w >= 3 && t.body) sit++;
            }
            for (let k = 1; k <= 6; k++) if (wall(x + cx * 0.15 * k, y + cy * 0.15 * k)) { s -= 8; break; }
            let back = 0; for (let k = 1; k <= 8; k++) if (wall(x - cx * 0.15 * k, y - cy * 0.15 * k)) { back = 1; break; }
            s += back * 1.5 + sit * 0.5;
            if (!best || s > best.s) best = { s: +s.toFixed(2), x: +x.toFixed(2), y: +y.toFixed(2), dir: +dir.toFixed(3) };
          }
        }
        return best;
      },
      nearSitter(from) {
        const s = G.map.entities.filter((e) => e && e._l160p && e._l160p.state === 'sit').sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0];
        if (!s) return null; const dx = s.x - from.x, dy = s.y - from.y, d = Math.hypot(dx, dy) || 1, r = Math.min(1.6, d - 0.4);
        return { x: s.x - (dx / d) * r, y: s.y - (dy / d) * r, dir: Math.atan2(dy, dx) };
      },
      dump() {
        const m = G.map, grid = []; for (let y = 0; y < m.h; y++) { let s = ''; for (let x = 0; x < m.w; x++) { const c = m.get(x, y); s += !c ? '.' : c.portal ? 'P' : c.door ? 'D' : c.top != null ? 'l' : '#'; } grid.push(s); }
        const L = m._l160;
        return { spawn: m.spawn, grid, ents: m.entities.filter((e) => e).map((e) => `${e.kind === 'npc' ? '@' : ''}${e.sprite || e.id}(${e.x.toFixed(1)},${e.y.toFixed(1)}${e.label ? ' "' + String(e.label).slice(0, 30) + '"' : ''})`), pieces: L ? L.pieces.map((p) => `${p.t}(${p.x.toFixed(1)},${p.y.toFixed(1)})`) : null };
      },
    };
  }, opt);
  const canvasBox = async () => page.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter((x) => x.offsetWidth > 300).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const settle = async () => { for (let i = 0; i < 5; i++) { await page.waitForTimeout(80); await ev(() => SH.frame()); } };
  const shot = async (name) => { const clip = await canvasBox(); const f = path.join(OUT, PRE + '-' + name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 85, clip }); console.log('wrote', f); };
  for (const r of rooms) {
    if (opt.dump) { const d = await ev(([id, h]) => { SH.at(id, h); SH.step(2); return SH.dump(); }, [r.id, r.h]); console.log('== ' + r.id, JSON.stringify(d.spawn)); console.log(d.grid.join('\n')); console.log(d.ents.join(' ')); if (d.pieces) console.log('pieces:', d.pieces.join(' ')); continue; }
    const c = await ev(([id, h, film, at]) => { SH.at(id, h); SH.step(2); if (!film) SH.wait(40); return at ? Object.assign({ s: 0 }, at) : SH.pick(); }, [r.id, r.h, r.film, opt.at]);
    if (!c) { console.log(r.id, 'no spot found'); continue; }
    console.log(r.id, '@' + r.h, 'camera', JSON.stringify(c));
    const name = r.id + (r.h !== 19 ? '-' + String(r.h).replace('.', '_') : '');
    if (!r.film) {
      await ev((c) => { SH.place(c.x, c.y, c.dir, c.pitch || 0.06); SH.frame(); }, c); await settle(); await shot(name);
      if (opt.near) { const n = await ev((c) => SH.nearSitter(c), c); if (n) { await ev((n) => { SH.place(n.x, n.y, n.dir, -0.04); SH.frame(); }, n); await settle(); await shot(name + '-near'); } }
      if (opt.window) { const w = await ev(() => { const W = G.map._r162w || []; const w = W[0]; if (!w) return null; let d = 2.2; while (d > 0.8 && G.map.isBlocked((w.x + w.nx * d) | 0, (w.y + w.ny * d) | 0)) d -= 0.2; return { x: w.x + w.nx * d, y: w.y + w.ny * d, dir: Math.atan2(-w.ny, -w.nx) }; }); if (w) { await ev((w) => { SH.place(w.x, w.y, w.dir, 0.1); SH.frame(); }, w); await settle(); await shot(name + '-window'); } }
      if (opt.classic) { await ev((c) => { R3D.setMode('off', { noSave: true }); SH.place(c.x, c.y, c.dir, 0.06); SH.frame(); }, c); await settle(); await shot(name + '-classic'); await ev(() => R3D.setMode('on', { noSave: true })); }
    } else {
      const dir2 = path.join(OUT, PRE + '-' + name + '-film'); fs.mkdirSync(dir2, { recursive: true });
      await ev((c) => { SH.place(c.x, c.y, c.dir, 0.06); SH.frame(); }, c); await settle(); const clip = await canvasBox();
      for (let i = 0; i < 80; i++) { await ev((c) => { SH.step(7); SH.place(c.x, c.y, c.dir, 0.06); SH.frame(); }, c); await page.waitForTimeout(30); await ev(() => SH.frame()); await page.screenshot({ path: path.join(dir2, 'f' + String(i).padStart(3, '0') + '.png'), clip }); }
      console.log('frames', dir2);
    }
  }
  await browser.close();
})();
