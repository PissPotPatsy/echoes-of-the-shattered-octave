# tools/art/wearer/game.py: Phase 225: the Wearer's approved painting made ready for the game (tools/art/wearer/bake.js runs it).
#   python3 tools/art/wearer/game.py <outdir>
# solid.png  the opaque body (wearer-solid.png) in the colours air.py gives it, before it is thinned to air: 320 high, twice the
#            game's painting, for js/figs222.js to cut into parts. The thinning, the crawling edge and the water of the face are
#            done there, on each picture of the moving figure, by air.py's own rules.
# still.png  the-wearer.png itself, 160 high, its own see-through kept: the standing sprite.
import sys, numpy as np, cv2
from PIL import Image
from pathlib import Path
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as EDT
here = Path(__file__).parent; out = Path(sys.argv[1])
im = cv2.imread(str(here / 'wearer-solid.png'), -1).astype(np.float32); C, S = im[..., :3], im[..., 3] / 255
L = C.mean(-1) / 255; tint = np.array([1.07, 1.02, .93]); g = np.clip(.015 + 1.10 * L + .35 * (L - .33), .02, 1)   # air.py
C = np.clip((.45 * C / 255 + .55 * L[..., None] * tint) * (g / np.maximum(L, .02))[..., None], 0, 1)
idx = EDT(S <= .5, return_distances=False, return_indices=True); C = C[idx[0], idx[1]]   # colour carried past the edge, so that no pale rim comes with it
ys, xs = np.where(S > .5); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
H = 320; W = 2 * round((x1 - x0) * 160 / (y1 - y0)); C = C[y0:y1, x0:x1]; S = S[y0:y1, x0:x1]
c = cv2.resize(C, (W, H), interpolation=cv2.INTER_AREA); a = cv2.resize(S, (W, H), interpolation=cv2.INTER_AREA)
c = np.clip(c + .45 * (c - cv2.GaussianBlur(c, (0, 0), .9)), 0, 1)
def pal(rgb, n):   # as few colours as it needs: no more than n, no dither
    return rgb.quantize(n, dither=0)
rgb = Image.fromarray((c[..., ::-1] * 255).round().astype(np.uint8)); m = a > .5
arr = np.asarray(rgb).copy(); arr[~m] = arr[m].mean(0); q = pal(Image.fromarray(arr), 127); p = np.asarray(q).copy(); p[~m] = 127
o = Image.fromarray(p, 'P'); o.putpalette((q.getpalette()[:381] + [0] * 768)[:768]); o.save(out / 'solid.png', transparency=127, optimize=True)
w = Image.open(here / 'the-wearer.png'); x = np.asarray(w).astype(np.float32) / 255; pm = np.dstack([x[..., :3] * x[..., 3:], x[..., 3]])
sw = round(w.width * 160 / w.height); r = cv2.resize(pm, (sw, 160), interpolation=cv2.INTER_AREA); r = np.clip(r + .45 * (r - cv2.GaussianBlur(r, (0, 0), .9)), 0, 1)
r[..., :3] = np.minimum(r[..., :3] / np.maximum(r[..., 3:], 1e-3), 1); Image.fromarray((r * 255).round().astype(np.uint8)).save(out / 'still.png')
print('solid', (W, H), 'scale', 160 / (y1 - y0), 'from', x0, y0, (out / 'solid.png').stat().st_size, 'still', (sw, 160))
