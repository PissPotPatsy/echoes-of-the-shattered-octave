// tools/art/wearer/bake.js — Phase 225: the Wearer's approved painting into the game, in two passes (as tools/art/foes221/bake.js).
//   node tools/art/wearer/bake.js still                    game.py's two pictures into js/assets.js: `wearer`, the standing sprite
//                                                          with its own see-through, and `wearer_solid`, the opaque body at twice
//                                                          the size, which js/figs222.js cuts into parts and thins to air
//   PREVIEW_URL=... node tools/art/wearer/bake.js poses    the four poses every foe has, from the moving figure seen from the front
// meta.air: the engine keeps the picture's own alpha and lays it over what is behind (js/engine.js, js/sprites21.js).
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const HERE = __dirname, FILE = path.join(HERE, '..', '..', '..', 'js', 'assets.js'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wearer-'));
const POSES = { _w1: ['walk', 0.25], _w2: ['walk', 0.75], _a1: ['wind', 1], _a2: ['strike', 0.45] };
// 255 colours with their alpha among them (k-means over the four channels, colour weighted by alpha: the same every run)
const PAL = 'import sys,io,numpy as np,cv2;from PIL import Image;x=np.asarray(Image.open(sys.argv[1]).convert("RGBA")).astype(np.float32);a=x[...,3]/255;m=a>.02;v=np.dstack([x[...,:3]*a[...,None],x[...,3:]])[m];cv2.setRNGSeed(7);_,l,c=cv2.kmeans(v,min(255,len(v)//4),None,(3,40,.3),2,cv2.KMEANS_PP_CENTERS);A=np.clip(c[:,3],1,255);C=np.clip(c[:,:3]/(A[:,None]/255),0,255).round().astype(np.uint8);q=np.full(m.shape,255,np.uint8);q[m]=l[:,0];o=Image.fromarray(q,"P");p=np.zeros((256,3),np.uint8);p[:len(C)]=C;t=np.zeros(256,np.uint8);t[:len(A)]=A.round();o.putpalette(p.tobytes());b=io.BytesIO();o.save(b,"PNG",transparency=t.tobytes(),optimize=True);sys.stdout.buffer.write(b.getvalue())';
const url = (b) => 'data:image/png;base64,' + b.toString('base64'), pal = (f) => url(execFileSync('python3', ['-c', PAL, f], { maxBuffer: 1 << 26 }));
function edit(fn) {
  const s = fs.readFileSync(FILE, 'utf8'), A = new Function(s + ';return ASSETS')(); if (!/^const ASSETS=\{/.test(s)) throw new Error('assets.js is not as expected');
  fn(A); fs.writeFileSync(FILE, 'const ASSETS=' + JSON.stringify(A) + s.slice(s.lastIndexOf('};') + 1)); new Function(fs.readFileSync(FILE, 'utf8'))(); console.log('assets.js', s.length, '->', fs.statSync(FILE).size);
}
(async () => {
  if (process.argv[2] === 'still') {
    console.log(String(execFileSync('python3', [path.join(HERE, 'game.py'), TMP])).trim());
    edit((A) => { A.spr.wearer = pal(path.join(TMP, 'still.png')); A.spr.wearer_solid = url(fs.readFileSync(path.join(TMP, 'solid.png'))); A.meta.wearer = { hs: 1, cx: 0.51, air: 1 }; }); return;
  }
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), br = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), pg = await br.newPage();
  await pg.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3000') + '/index.html?nosw=1'); await pg.waitForFunction(() => typeof MOVES221 !== 'undefined' && MOVES221.FIGS.wearer && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
  const out = await pg.evaluate((P) => { const R = {}; for (const p in P) { const [mv, u] = P[p], n = MOVES221.FIGS.wearer.MOVES[mv].n, s = MOVES221.WEARER.small(MOVES221.getFrame('wearer', mv, Math.round(u * (n - 1)), 0, true)); const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.data.buffer.slice(0)), s.w, s.h), 0, 0); R[p] = { u: c.toDataURL('image/png').split(',')[1], hs: s.hs, cx: s.cx, w: s.w, h: s.h }; } return R; }, POSES);
  await br.close(); edit((A) => { for (const p in out) { const o = out[p], f = path.join(TMP, 'p.png'); fs.writeFileSync(f, Buffer.from(o.u, 'base64')); A.spr['wearer' + p] = pal(f); A.meta['wearer' + p] = { hs: +(o.h / 160).toFixed(4), cx: +o.cx.toFixed(4), air: 1 }; console.log(p, o.w, o.h, A.spr['wearer' + p].length); } });
})();
