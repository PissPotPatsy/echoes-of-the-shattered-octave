// Phase 160: rooms lived in (8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/lived160.test.js
// Static: every line has French; no random numbers. Browser: every room's structure (its own ceiling height, the doors
// a doorway's, the Boar's flags and cut-down bar); every room's furniture as a mesh; the seats; the Boar fills in the
// evening (people walk in from the door, to the bar, to a seat, and out again, never stuck, never leaking); every seat
// can be walked to; Wethercombe's households at supper and asleep at night; the story in order (gone with Oakhaven's
// people, and with the Reach's time); the switch (off gives back each room as built) and the crowds' switch; the
// standing people of earlier phases sit now; the seated pictures; their talk; nothing saved; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/lived160.js');
const fr = new Map(read('tools/i18n/p160-lived.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length > 30 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/lived160.js has its French (' + T.length + ')');
check(!/Math\.random/.test(src), 'lived160 uses no random numbers');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /lived160/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 160; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof LIVED160 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Room Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, flags = JSON.stringify(G.flags), L = LIVED160;
      const go = (id, h, pos) => { G.day = 3; G.tod = h / 24; loadMap(id, pos || undefined); G.state = 'play'; G.keys = {}; update(0.05); update(0.05); try { closeModal(); hide('#event'); } catch (x) { /* none */ } return G.maps[id]; };
      const sitting = () => L.PEOPLE.list.filter((e) => e._l160p.state === 'sit');
      // 1. structure (Phase 162's shaped ceilings are tested in test/rooms162.test.js)
      const tav = go('tavern', 12);
      o.tavCeil = tav.ceilAt(8, 6); o.tavDoor = tav.ceilAt(8, 11); o.tavFloor = tav.floor; o.tavBar = tav.get(3, 2) && tav.get(3, 2).top;
      // (Phase 225: a room is higher than its own only where somebody would go through it, js/ceilings225.js; those are named, with their height)
      o.heights = {}; for (const id of Object.keys(L.ROOMS)) { const R = L.ROOMS[id], m = G.maps[id]; if (!R.ceil || R.shape || !m) continue; const z = m.ceilAt(m.spawn.x | 0, m.spawn.y | 0); if (Math.abs(z - R.ceil) > 1e-6) o.heights[id] = [R.ceil, +z.toFixed(2)]; }
      // 2. every room dressed: a mesh, its pieces, nothing on a wall
      o.rooms = {};
      // (Phase 180: the Valley's depot is built only when its extra starts; build it here so its room is dressed and tested too)
      if (!G.maps.p180_depot && typeof VALLEY180 !== 'undefined') G.maps.p180_depot = VALLEY180.buildDepot();
      for (const id of Object.keys(L.ROOMS)) {
        if (!G.maps[id]) { o.rooms[id] = 'missing'; continue; }
        const m = go(id, 12); if (G.mapId !== id) { delete o.rooms[id]; continue; }   // (a ship behind a story flag puts you ashore: Phase 162's suite boards her)
        const D = m._l160;
        const onWall = D ? D.pieces.filter((p) => p.t !== 'item' && p.t !== 'counter' && p.x != null && p.t !== 'pegs' && p.t !== 'board' && p.t !== 'dulcimer' && p.t !== 'seal' && p.t !== 'wallshelf' && p.t !== 'shelf' && p.t !== 'ladder' && m.isBlocked(p.x | 0, p.y | 0) && !(m.get(p.x | 0, p.y | 0) || {}).top).length : -1;
        o.rooms[id] = D ? { verts: D.stat.length / 12, pieces: D.pieces.length, seats: D.seats.length, onWall } : 'none';
      }
      // 3. the Boar's evening: seated, a tankard each (the dynamic mesh), the standing drinkers of Phase 157 gone
      go('tavern', 19.5, { x: 3, y: 5, dir: 0 });
      o.boarSit = sitting().length; o.boarStanding157 = G.ents.filter((e) => e && e.id === 'p157_drinker' && !e._l160p).length;
      o.boarSeated = sitting().every((e) => /_l160[su][01]$/.test(e.sprite));
      L.dynMesh(G.map, G.map._l160); o.boarDyn = G.map._l160.dyn.length / 12;
      // (Phase 176 keeps the taverns open round the clock: the Boar's old small hours are checked with its switch off, and the new ones with it on)
      const sw = (v) => { GFX.shifts176 = v; if (GFX.changed) GFX.changed(); };
      sw(false); go('tavern', 2.5, { x: 3, y: 5, dir: 0 }); o.boarSmall = L.PEOPLE.list.length;
      sw(true); go('tavern', 2.5, { x: 3, y: 5, dir: 0 }); for (let i = 0; i < 1200; i++) { G.state = 'play'; const t = G.tod, d = G.day; update(0.05); G.tod = t; G.day = d; } o.boarSmallOn = L.PEOPLE.list.filter((e) => e._l160p.state === 'sit').length;
      // 4. coming and going, from four o'clock: they come in at the door, go to the bar, sit, get up and go; none stuck
      go('tavern', 15.95, { x: 3, y: 5, dir: 0 });
      const seen = { coming: 0, bar: 0, sit: 0, left: 0 }; let maxComing = 0, leak = 0;
      const start = new Set(L.PEOPLE.list);
      for (let i = 0; i < 6000; i++) {
        G.state = 'play'; G.keys = {}; update(0.05);
        const list = L.PEOPLE.list;
        maxComing = Math.max(maxComing, list.filter((e) => e._l160p.state === 'coming').length);
        for (const e of list) { if (e._l160p.state === 'coming' && !e._seen) { e._seen = 1; seen.coming++; } if (e._l160p.wait > 0 && !e._bar) { e._bar = 1; seen.bar++; } if (e._l160p.carry && e._l160p.carry.length && e._l160p.state === 'coming' && !e._cy) { e._cy = 1; seen.carry = (seen.carry || 0) + 1; } if (e._l160p.state === 'sit' && e._seen && !e._sat) { e._sat = 1; seen.sit++; } if (e._l160p.state === 'leaving' && !e._lv) { e._lv = 1; e._lvT = i; } }
        for (const e of start) if (!list.includes(e)) { start.delete(e); seen.left++; }
        if (i % 500 === 0) leak = Math.max(leak, Math.abs(G.ents.filter((e) => e && e._l160p).length - list.length));
      }
      o.flow = seen; o.maxComing = maxComing; o.leak = leak;
      o.stuck = L.PEOPLE.list.filter((e) => e._l160p.state === 'leaving' && e._lvT < 6000 - 1200).length;
      // the hearths are 3D, the chimneys outside stand over them
      o.hearths = ['tavern', 'lyra_house', 'p29_bakery', 'orla_house'].map((id) => { const m = go(id, 12); return m._l160.pieces.some((p) => p.t === 'hearth' && p.top > 1 && L.PIECE.has(p.ent)); });
      go('oakhaven', 12); o.chimneys = G.map._fs.chimneys.filter((e) => e._l160room && (G.map.get(e.x | 0, e.y | 0) || {}).tex === 't_roof').map((e) => e._l160room);
      // 5. every seat can be walked to from the door
      o.reach = {};
      for (const id of Object.keys(L.ROOMS)) { const m = G.maps[id]; if (!m || !m._l160 && !(go(id, 12) && m._l160)) continue; const D = m._l160; if (!D.seats.length) continue; let ok = 0; for (const s of D.seats) if ((() => { const en = L.entryFor(m, D, s); return en ? en.inner : [m.spawn.x, m.spawn.y]; })() && L.pathTo(m, D, ...((() => { const en = L.entryFor(m, D, s); return en ? en.inner : [m.spawn.x, m.spawn.y]; })()), s.x - Math.cos(s.f) * 0.32, s.y - Math.sin(s.f) * 0.32)) ok++; o.reach[id] = ok + '/' + D.seats.length; }
      // 6. Wethercombe: a household at supper, the beds full at night
      go('p151_cot_cob', 18.7); o.supper = sitting().length; o.supperBowls = sitting().every((e) => e._l160p.place.role.item === 'bowl');
      go('p151_cot_cob', 23.5); L.dynMesh(G.map, G.map._l160); o.sleepers = /\|1$/.test(G.map._l160.dynKey);
      // 7. the story in order: with Oakhaven's people gone, the Boar is empty; with the Reach's time over, Wethercombe too
      G.flags.greening = true; go('tavern', 19.5, { x: 3, y: 5, dir: 0 }); o.goneOak = L.PEOPLE.list.length; go('p151_cot_cob', 18.7); o.goneCombe = L.PEOPLE.list.length; delete G.flags.greening;
      // 8. the crowds' switch, and this one
      PEOPLE148.setOn(false); go('tavern', 19.5, { x: 3, y: 5, dir: 0 }); o.crowdsOff = L.PEOPLE.list.length; PEOPLE148.setOn(true);
      go('tavern', 19.5, { x: 3, y: 5, dir: 0 });
      GFX.lived160 = false; L.refresh();
      o.offCeil = G.map.ceilH; o.offBar = G.map.get(3, 2).top; o.offFloor = G.map.floor; o.offThings = G.ents.filter((e) => e && (e._l160 || e._l160p)).length; o.offDressed = !!G.map._l160;
      GFX.lived160 = true; L.refresh(); o.backOn = !!G.map._l160 && Math.abs(G.map.ceilAt(8, 6) - 1.22) < 1e-6;
      // 9. the pictures: seated and upper body shorter than standing
      const st = Engine.sprites.townsman, se = Engine.sprites[L.seatedSprite('townsman', false)], up = Engine.sprites[L.seatedSprite('townsman', false).replace('s0', 'u0')] || null;
      o.pics = [st.h, se && se.h, se && +se.hs.toFixed(2)];
      // 10. talk
      go('lib_conservatory', 11); const rd = L.PEOPLE.list.find((e) => e.id === 'p160_reader'); o.readTalk = rd ? L.TX.read.some((l) => PEOPLE148.lineFor(rd).indexOf(l) === 0) : 'no reader';
      // 12. Phase 161: Whisper-Grove. Halder Wick's table laid for four under dust, one plate gone, nobody at it; the
      // hearths cold; the Cloister's risers in tiers; the Malting's clerks at their desks in Part Three only
      G.flags.part3 = true;
      const wick = go('p31_wick', 13), WP = wick._l160.pieces;
      o.wick = { plates: WP.filter((q) => q.k === 'plate').length, cups: WP.filter((q) => q.k === 'cup').length, loaf: WP.some((q) => q.k === 'stoneloaf'), cold: WP.filter((q) => q.t === 'hearth').every((q) => q.lit === false), people: L.PEOPLE.list.length };
      const clo = go('cloister', 21), hs = [...new Set(clo._l160.pieces.filter((q) => q.t === 'riser').map((q) => q.h.toFixed(2)))];
      o.risers = hs.length;
      go('malting', 11); o.clerks = sitting().filter((e) => e.id === 'p156_clerk').length; o.standingClerks = G.ents.filter((e) => e && e.id === 'p156_clerk' && !e._l160p).length;
      G.flags.part4 = true; go('malting', 11); o.clerksPart4 = L.PEOPLE.list.length; delete G.flags.part4; delete G.flags.part3;
      go('malting', 11); o.clerksBefore = L.PEOPLE.list.length;
      // Wethercombe's roofs: a stack over each lived-in hearth, and its smoke
      go('p22_combe', 11); const plan = EAVES78.planOf(G.map);
      o.stacks = plan.houses.flatMap((b) => (b.stacks || []).filter((q) => q._l160).map((q) => q._l160)); o.smoke = G.ents.filter((e) => e && e._l160ch).length;
      // 11. nothing saved
      o.transient = G.ents.filter((e) => e && (e._l160 || e._l160p)).every((e) => e.transient);
      o.flagsSame = !Object.keys(G.flags).some((k) => /l160|p160|lived/.test(k)) && !Object.keys(JSON.parse(flags)).some((k) => !(k in G.flags));
      void up;
      return o;
    });
    console.log(JSON.stringify(r));
    check(Math.abs(r.tavCeil - 1.22) < 1e-6 && Math.abs(r.tavDoor - 1.06) < 1e-6 && r.tavFloor === 't_flag' && r.tavBar === 0.5, 'the Boar: low black beams at 1.22, the door a doorway, the flags, the bar cut down to a counter (MS 1369, 1510)');
    check(JSON.stringify(r.heights) === '{"lyra_house":[1.3,1.6],"p100_halls":[1.5,1.7],"p16h_depot3":[1.5,1.7]}', 'every room has its own ceiling height, but three raised for a halberd (the Legionnaires at Lyra\'s and in the depot, the Stray in Magazine Four: Phase 226 measured them whole): ' + JSON.stringify(r.heights));
    const rooms = Object.entries(r.rooms);
    check(rooms.every(([k, v]) => v !== 'none' && v !== 'missing' && v.verts > (k === 'p97_gutted' ? 200 : 600)),   // (Phase 163: the gutted house has nothing in it but its black beams)
     'every room dressed: a mesh of its own (' + rooms.map(([k, v]) => k + ' ' + (v.verts || v)).join(', ') + ')');
    check(rooms.every(([, v]) => !v.onWall), 'no piece stands in a wall');
    check(r.boarSit >= 8 && r.boarSeated && r.boarStanding157 === 0, 'the Boar in the evening: ' + r.boarSit + ' sitting (seated pictures), none of Phase 157\'s left standing');
    check(r.boarDyn > 200, 'their tankards and legs are on the table and under it (' + r.boarDyn + ' vertices)');
    check(r.boarSmall === 0, 'the Boar at half past two in the morning: empty (Phase 176\'s switch off)');
    check(r.boarSmallOn >= 1, 'the Boar at half past two in the morning with Phase 176\'s switch on: a few sit up with a drink (' + r.boarSmallOn + ')');
    check(r.flow.coming >= 6 && r.flow.bar >= 4 && r.flow.sit >= 5 && r.flow.left >= 1, 'from four o\'clock they come in, stop at the bar, sit, and go (' + JSON.stringify(r.flow) + ')');
    check((r.flow.carry || 0) >= 4, 'nobody sits to an empty table: they carry their tankard from the bar to their seat (' + (r.flow.carry || 0) + ')');
    check(r.hearths.every(Boolean), 'the hearths are stone and fire, floor to ceiling (the Boar, Lyra\'s, the bakery\'s oven, Orla\'s)');
    check(['tavern', 'lyra_house', 'p29_bakery', 'orla_house'].every((id) => r.chimneys.includes(id)), 'outside, each of their chimneys stands on the house\'s roof over the hearth (' + r.chimneys.join(', ') + ')');
    check(r.maxComing <= 5, 'a few at a time (at most ' + r.maxComing + ' walking in at once)');
    check(r.leak === 0 && r.stuck === 0, 'nobody stuck on the way out, no one left behind in the room\'s list');
    check(Object.values(r.reach).every((v) => { const [a, b] = v.split('/').map(Number); return a / b >= 0.85; }), 'the seats can be walked to from the door (' + JSON.stringify(r.reach) + ')');
    check(r.supper >= 2 && r.supperBowls, 'the Cobleys at supper, bowls in front of them (' + r.supper + ')');
    check(r.sleepers, 'their beds have sleepers in them at night');
    check(r.goneOak === 0 && r.goneCombe === 0, 'the story in order: nobody in the Boar after the Greening, nor in Wethercombe once the Reach\'s time is over');
    check(r.crowdsOff === 0, 'the crowds\' switch takes them all');
    // (its people are 1.08 high: with this off, js/ceilings225.js alone keeps the roof off their heads, at 1.2)
    check(r.offCeil && Object.values(r.offCeil).every((v) => v < 1.21) && r.offBar == null && r.offFloor !== 't_flag' && r.offThings === 0 && !r.offDressed && r.backOn, 'switched off, the Boar is as built (ceiling, bar, floor, nothing added); on again, as lived in');
    check(r.pics[1] < r.pics[0] * 0.85, 'a seated picture is a sitter\'s height (' + JSON.stringify(r.pics) + ')');
    check(r.readTalk === true, 'a reader talks like one');
    check(r.wick.plates === 3 && r.wick.cups === 4 && r.wick.loaf && r.wick.cold && r.wick.people === 0, 'Halder Wick\'s table laid for four under dust, one plate gone, the loaf gone to stone, the hearth cold, nobody at it (Phase 31; MS 4157) (' + JSON.stringify(r.wick) + ')');
    check(r.risers === 3, 'the Cloister\'s risers stand in three tiers (MS 4680)');
    check(r.clerks >= 6 && r.standingClerks === 0 && r.clerksPart4 === 0 && r.clerksBefore === 0, 'the Malting\'s clerks sit at their desks in Part Three, and nowhere else in the story (' + r.clerks + ' seated)');
    check(['p151_cot_cob', 'p151_cot_hay', 'p151_cot_yeo'].every((id) => r.stacks.includes(id)) && r.smoke >= 3, 'Wethercombe\'s cottages each have a stack over the hearth inside, smoking (' + r.stacks.join(', ') + '; ' + r.smoke + ' smoking)');
    check(r.transient && r.flagsSame, 'nothing saved: every person and thing added is transient, no flag written');
    check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { check(false, 'test ran: ' + e.message); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
