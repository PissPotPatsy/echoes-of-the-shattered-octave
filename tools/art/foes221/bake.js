// tools/art/foes221/bake.js — Phase 222: the cut paintings (cut.py) into the game, in two passes.
//   python3 tools/art/foes221/cut.py                       cut/<name>.png
//   node tools/art/foes221/bake.js still                   each painting as its foe's standing sprite in js/assets.js
//   node tools/art/foes221/bake.js fine [names]            (Phase 229) only the finer paint of each (cut.py --fine), and nothing else touched
//   (Phase 228: a name after it, and only that one is put in: bake.js still slagghast)
//   PREVIEW_URL=... node tools/art/foes221/bake.js poses   the four poses every foe has (two steps, a wind-up, a blow), made
//                                                          from the game's own moving figure (js/figs222.js) seen from the front
// The sprites are what the game shows where the moving figure is not used (the title's flight, a mod, the classic picture of a
// foe standing far off), so both come from one painting.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const HERE = __dirname, ROOT = path.join(HERE, '..', '..', '..'), FILE = path.join(ROOT, 'js', 'assets.js');
// painting -> sprite, the figure's key, and the pictures that stand for the four poses: [move, share of it]
const LIST = {
  lyra: ['lyra', 'lyraN229', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['hum', 0], _a2: ['sing', 0], _seated: ['seat', 0, 'lyraW229'] }],             // Phase 229 (js/figs229b.js); all of it by lyra229.sh
  lyra_coat: ['lyra_coat', 'lyraC229', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['hum', 0], _a2: ['sing', 0] }],
  golem: ['golem', 'golem', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['wind', 1], _a2: ['swing', 0.6] }],
  teller: ['bosun', 'teller', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['fourUp', 1], _a2: ['fourHit', 0.5] }],
  flambeau: ['p95_flambeau', 'flambeau', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['lift', 1], _a2: ['short', 0.5] }],
  lamplighter: ['p92_lamplighter', 'lamplighter', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['back', 1], _a2: ['sweep', 0.5] }],
  sant: ['p95_sant', 'sant', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['raise', 1], _a2: ['bring', 0.55], _kneel: ['death', 1] }],
  slagghast: ['slagghast', 'slagghast', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['count', 1], _a2: ['blow', 0.5] }],
  nineteen: ['p94_nineteen', 'nineteen', { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['wind', 1], _a2: ['strike', 0.55] }],
};
// where each stands across its painting (a raised lamp or a hung censer puts a man off the middle of it)
const HS = { lyra: 148 / 160, lyra_coat: 148 / 160 };   // (Phase 229: she is small)
const CX = { lyra: 62.8 / 130, lyra_coat: 65.2 / 134, golem: 53 / 104, teller: 42 / 78, flambeau: 43 / 75, lamplighter: 43 / 75, sant: 38 / 69, nineteen: 42 / 84, slagghast: 50 / 81 };
// (Phase 228) more of him, twice the size: the painting again for the moving figure to be cut from, and his back (slagghast-back.py)
const FINE = (id, k) => ({ [k]: { [id + '_fine']: k + '-fine' } });   // (Phase 229) the finer paint, laid under the same outline (FINE in js/moves221.js)
const MORE = { ...FINE('golem', 'golem'), ...FINE('bosun', 'teller'), ...FINE('p95_flambeau', 'flambeau'), ...FINE('p92_lamplighter', 'lamplighter'), ...FINE('p95_sant', 'sant'), ...FINE('p94_nineteen', 'nineteen'), lyra: { lyra_parts: 'lyra-parts' }, slagghast: { slagghast_big: 'slagghast-big', slagghast_back: 'slagghast-back' } };
if (process.argv[3]) for (const k in LIST) if (!process.argv[3].split(',').includes(k)) delete LIST[k];
// (Phase 229) a picture that is in 255 colours or fewer already keeps every one of them (the quantizer would make 131 of Lyra's 250); the rest as before, the finer paint with its palette settled by k-means
const squash = (buf, fine) => { const t = path.join(require('os').tmpdir(), 'bake222.png'); fs.writeFileSync(t, buf); return 'data:image/png;base64,' + execFileSync('python3', ['-c', `import sys,io
from PIL import Image
m=Image.open(sys.argv[1]).convert("RGBA")
a=m.split()[3].point(lambda v:255 if v>100 else 0)
o0=Image.composite(m.convert("RGB"),Image.new("RGB",m.size),a)
n=o0.getcolors(256)
A=a.tobytes()
if n and len(n)<=255:
    p=[]
    ix={}
    for _,c in n:
        ix[c]=len(p)//3
        p+=list(c)
    d=bytearray(ix[c] for c in o0.getdata())
else:
    q=m.convert("RGB").quantize(255,dither=0,kmeans=3 if sys.argv[2]=="1" else 0)
    p=q.getpalette()[:765]
    d=bytearray(q.tobytes())
d=bytes(255 if A[i]==0 else v for i,v in enumerate(d))
o=Image.frombytes("P",m.size,d)
o.putpalette(p+[0]*(768-len(p)))
b=io.BytesIO()
o.save(b,"PNG",transparency=255)
sys.stdout.buffer.write(b.getvalue())`, t, fine ? '1' : '0']).toString('base64'); };
function edit(fn) {
  const s = fs.readFileSync(FILE, 'utf8'), A = new Function(s + ';return ASSETS')(); fn(A);
  if (!/^const ASSETS=\{/.test(s)) throw new Error('assets.js is not as expected');
  fs.writeFileSync(FILE, 'const ASSETS=' + JSON.stringify(A) + s.slice(s.lastIndexOf('};') + 1)); new Function(fs.readFileSync(FILE, 'utf8'))();
}
const png = (f) => { const b = fs.readFileSync(f); return { b, w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
(async () => {
  if (process.argv[2] === 'still') { edit((A) => { for (const k in LIST) { const [id] = LIST[k], { b } = png(path.join(HERE, 'cut', k + '.png')); A.spr[id] = squash(b); delete A.meta[id]; if (CX[k]) A.meta[id] = { hs: HS[k] || 1, cx: +CX[k].toFixed(4) }; for (const m in MORE[k] || {}) { const f = path.join(HERE, 'cut', MORE[k][m] + '.png'); if (!fs.existsSync(f)) continue; A.spr[m] = squash(png(f).b, /_fine$/.test(m)); A.meta[m] = { hs: 1, cx: CX[k] }; } } }); return; }
  if (process.argv[2] === 'fine') { edit((A) => { for (const k in LIST) for (const m in MORE[k] || {}) if (/_fine$/.test(m)) { A.spr[m] = squash(png(path.join(HERE, 'cut', MORE[k][m] + '.png')).b, true); A.meta[m] = { hs: 1, cx: CX[k] }; console.log(m, A.spr[m].length); } }); return; }
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), br = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), pg = await br.newPage();
  await pg.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3000') + '/index.html?nosw=1'); await pg.waitForFunction(() => typeof MOVES221 !== 'undefined' && MOVES221.FIGS.golem && Engine.sprites.proctor && Engine.sprites.lyra_parts && G.state === 'title', null, { timeout: 180000 });
  const out = await pg.evaluate((L) => { const R = {}; for (const k in L) { const [id, key, P] = L[k]; for (const p in P) { const [mv, u, other] = P[p], fk = other || key, n = MOVES221.FIGS[fk].MOVES[mv].n, s = MOVES221.getFrame(fk, mv, Math.round(u * (n - 1)), 0, true); const c = document.createElement('canvas'); const K = s.h / (s.hs * 160), w = Math.round(s.w / K), h = Math.round(s.h / K); c.width = s.w; c.height = s.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.data.buffer.slice(s.data.byteOffset, s.data.byteOffset + s.data.byteLength)), s.w, s.h), 0, 0); const d = document.createElement('canvas'); d.width = w; d.height = h; const g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); R[id + p] = { u: d.toDataURL('image/png').split(',')[1], hs: s.hs, cx: s.cx, w, h, dy: s.dy || 0 }; } } return R; }, LIST);
  await br.close(); edit((A) => { for (const k in out) { const o = out[k]; A.spr[k] = squash(Buffer.from(o.u, 'base64')); A.meta[k] = { hs: +o.hs.toFixed(4), cx: +o.cx.toFixed(4) }; if (o.dy) A.meta[k].dy = +o.dy.toFixed(4); console.log(k, o.w, o.h, A.meta[k], A.spr[k].length); } });
})();
