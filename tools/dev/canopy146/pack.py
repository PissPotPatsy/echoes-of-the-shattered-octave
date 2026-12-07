# Pack a Canopy bake (tools/dev/canopy146/bake.html, 3072 x 768 maps) into the game's three 1536 x 384 opaque images:
#   <out>-col.png  the lit colour (sRGB), black where there is sky
#   <out>-glow.png the glow (veins, fronds, crystals), black where there is sky
#   <out>-aux.png  R: 0 = sky, else 1 + distance / 4000 m * 254;  G: 0 = no crystal, else 1 + the crystal's phase * 254;  B: 0
# Row 0 is the zenith, row 383 the horizon; column c looks along az = (c + 0.5) / 1536 * 2pi - pi (az = atan2(y, x) on the map).
# python3 pack.py <bake prefix> <out prefix>
import sys
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
L = lambda k: np.asarray(Image.open(f'{src}-{k}.png').convert('RGB')).astype(np.float32) / 255.0
col, glow, dist, cry = L('col'), L('glow'), L('dist'), L('cry')
H2, W2 = col.shape[:2]; H, W = H2 // 2, W2 // 2
def blocks(a): return a.reshape(H, 2, W, 2, -1).transpose(0, 2, 1, 3, 4).reshape(H, W, 4, -1)
cov = blocks(dist[..., 1:2])[..., 0]                       # 4 sub-pixels' coverage
covered = cov.mean(-1) > 0.5
w = (cov > 0.5).astype(np.float32); ws = np.maximum(w.sum(-1, keepdims=True), 1)
avg = lambda a: (blocks(a) * w[..., None]).sum(2) / ws
C, G = avg(col), avg(glow)
D = (blocks(dist[..., 0:1])[..., 0] * w).sum(-1) / ws[..., 0] * 4000.0
cg, cr = blocks(cry[..., 1:2])[..., 0], blocks(cry[..., 0:1])[..., 0]
k = cg.argmax(-1); g1 = np.take_along_axis(cg, k[..., None], -1)[..., 0]; r1 = np.take_along_axis(cr, k[..., None], -1)[..., 0]
crystal = (g1 > 0.3) & covered
ph = np.where(crystal, np.clip(r1 / np.maximum(g1, 1e-3), 0, 1), 0)
aux = np.zeros((H, W, 3), np.uint8)
aux[..., 0] = np.where(covered, 1 + np.round(np.clip(D / 4000.0, 0, 1) * 254), 0)
aux[..., 1] = np.where(crystal, 1 + np.round(ph * 254), 0)
C[~covered] = 0; G[~covered] = 0
Image.fromarray((np.clip(C, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f'{out}-col.png', optimize=True)
Image.fromarray((np.clip(G, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f'{out}-glow.png', optimize=True)
Image.fromarray(aux).save(f'{out}-aux.png', optimize=True)
cols = np.where(covered.any(0))[0]
print('covered', covered.mean().round(3), 'crystals', int(crystal.sum()), 'dist m', int(D[covered].min()), int(D[covered].max()))
