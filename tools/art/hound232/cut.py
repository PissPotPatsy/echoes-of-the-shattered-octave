#!/usr/bin/env python3
"""Phase 232: the hound, cut from its one painting into pieces that move.

  python3 tools/art/hound232/cut.py          (numpy, Pillow, OpenCV)

In:  tools/art/hound232/src/hound.png (1157 x 783, the owner's word of 30 Dec 2026: "a much more aggressive look especially its head and face").
Out: img/hound232.png  the pieces, each by itself, at SC of the painting's size;  js/hound232-mesh.js  what they are hung on.

Every piece is a sheet of small triangles laid over its own paint, bulged to the depth the animal has there (a "heightfield"), and the same again
for the far side; so seen from the side it is the painting, and turned about it has a front. A point's second place in the atlas (u2, v2, w) is the
patch of its own hide that shows where the sheet turns end on, where the side's paint would be drawn out into streaks. What the painting does not
have is built: the teeth, the claws, the roof of the mouth, the ragged edge of the mane seen from the front (cut from the painting's own edge).
Units: painting pixels. X to the nose (from 560), Y to the hound's left (toward the painter), Z up (the ground at row 770).
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SC, OX, OZ = 0.5, 560, 770
im = np.array(Image.open(os.path.join(HERE, 'src', 'hound.png')).convert('RGBA')); H, W = im.shape[:2]
A = im[..., 3].copy()

# ---------------------------------------------------------------- the pieces' outlines, on the painting
P = {
 'body': [(178,335),(186,250),(212,185),(275,88),(390,45),(500,10),(590,-9),(700,10),(765,45),(792,88),(850,113),(905,143),(950,160),(985,172),(1008,192),(1045,232),(1086,285),(1088,322),(1115,358),(1157,392),(1157,428),(1140,446),
          (1122,444),(1085,438),(1060,431),(1030,415),(1000,407),(985,412),(969,428),(960,450),(962,480),(969,513),(985,543),(1002,563),(1036,570),(1041,583),(1010,586),(980,583),(962,566),(940,530),(912,492),(884,462),(862,455),
          (838,470),(800,500),(765,512),(735,508),(700,494),(655,485),(630,500),(585,500),(556,470),(520,430),(490,392),(447,348),(405,338),(384,338),(374,385),(352,440),(300,440),(255,402),(238,352)],
 'fore': [(556,420),(585,352),(625,318),(680,330),(702,400),(692,470),(712,560),(742,640),(775,690),(860,728),(860,783),(700,783),(686,690),(648,650),(622,600),(596,552),(556,535),(572,480)],
 'hind': [(212,270),(270,205),(335,215),(378,290),(388,350),(364,420),(348,462),(292,512),(272,560),(272,636),(318,650),(332,716),(198,722),(198,636),(214,560),(210,500),(233,450),(248,400),(214,332)],
 'tail': [(268,318),(276,430),(150,468),(5,485),(5,425),(130,368),(205,332)],
 'ear':  [(764,14),(850,42),(922,92),(962,132),(990,172),(962,180),(930,168),(880,138),(830,108),(798,84),(772,52)],
}
def poly(name, soft=0):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(P[name], np.int32)], 255); return m
rng = np.random.RandomState(232)
noise = cv2.GaussianBlur(rng.rand(H, W).astype(np.float32), (0, 0), 3); noise = (noise - noise.mean()) / noise.std()
def ragged(m, k=7):   # a piece's cut edge follows no straight line: it breaks up as the hide does
    d = cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(255 - m, cv2.DIST_L2, 5); return ((d + noise * k * 0.5 - k * 0.4) > 0).astype(np.uint8) * 255
MASK = {}
for n in P:
    m = poly(n); m = ragged(m) if n in ('fore', 'hind', 'tail') else m; m = np.minimum(m, A); num, lab, st, _ = cv2.connectedComponentsWithStats((m > 90).astype(np.uint8), connectivity=8); big = 1 + int(np.argmax(st[1:, 4])); MASK[n] = np.where((lab == big) | (m <= 90) & (cv2.dilate((lab == big).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0), m, 0).astype(np.uint8)   # (no loose scrap)
# under the near ear lies more of the neck: that ear is a piece of its own now
rgb = im[..., :3].copy()
near = np.zeros((H, W), np.uint8); cv2.fillPoly(near, [np.array([(690,150),(720,140),(790,146),(850,168),(915,202),(946,226),(938,250),(880,240),(800,212),(735,186),(690,170)], np.int32)], 255)
src = np.roll(np.roll(rgb, 78, 0), -20, 1)              # (the hide between the ears, from a little above)
soft = cv2.GaussianBlur(near, (0, 0), 7)[..., None].astype(np.float32) / 255
fill = cv2.addWeighted(cv2.inpaint(rgb, near, 9, cv2.INPAINT_TELEA), 0.35, src, 0.65, 0)
body_rgb = (rgb * (1 - soft) + fill * soft).astype(np.uint8)

# ---------------------------------------------------------------- the atlas
cells, x, y, rowh, AW = {}, 2, 2, 0, 640
def put(name, rect, colour, alpha):
    global x, y, rowh
    x0, y0, x1, y1 = rect; x0 = max(0, x0); y0 = max(0, y0); x1 = min(W, x1); y1 = min(H, y1); w, h = int(round((x1-x0)*SC)), int(round((y1-y0)*SC))
    c = np.dstack([colour, alpha])[y0:y1, x0:x1]; a = cv2.resize(c[..., 3], (w, h), interpolation=cv2.INTER_AREA)
    pm = cv2.resize(c[..., :3].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
    if x + w + 2 > AW: x = 2; y += rowh + 3; rowh = 0
    cells[name] = dict(at=(x, y), rect=(x0, y0, x1, y1), img=np.dstack([np.clip(pm, 0, 255), a]).astype(np.uint8)); x += w + 3; rowh = max(rowh, h)
def box(m): ys, xs = np.where(m > 40); return int(xs.min())-3, int(ys.min())-3, int(xs.max())+4, int(ys.max())+4
full = np.full((H, W), 255, np.uint8)
put('body', box(MASK['body']), body_rgb, MASK['body'])
put('fore', box(MASK['fore']), rgb, MASK['fore']); put('hind', box(MASK['hind']), rgb, MASK['hind'])
put('tail', box(MASK['tail']), rgb, MASK['tail']); put('ear', box(MASK['ear']), rgb, MASK['ear'])
spk = np.zeros((H, W), np.uint8); cv2.fillPoly(spk, [np.array([(498,0),(790,0),(760,100),(690,118),(560,118),(510,100)], np.int32)], 255)
put('spikes', (498, 0, 770, 118), rgb, np.minimum(spk, A))
put('floor', (968, 430, 1040, 562), rgb, full)
put('paw', (968, 652, 1098, 730), rgb, A)
TH = 40; tooth = np.zeros((TH, 12, 4), np.uint8)
for r in range(TH):
    t = r / (TH - 1); c = np.array([96, 66, 44]) * (1 - min(1, t * 2.2)) + np.array([226, 210, 176]) * min(1, t * 2.2); tooth[r, :, :3] = np.clip(c + rng.randint(-10, 10, (12, 1)), 0, 255); tooth[r, :, 3] = 255
gum = np.zeros((30, 40, 4), np.uint8); g0 = cv2.resize(rgb[398:428, 1005:1045], (40, 30)); gum[..., :3] = g0 * 0.8; gum[..., 3] = 255
pal = np.zeros((40, 40, 4), np.uint8)
for r in range(40): pal[r, :, :3] = np.clip(np.array([58, 16, 20]) * (1 - r / 39) + np.array([10, 4, 7]) * (r / 39) + rng.randint(-5, 6, (40, 3)) + (8 if r % 7 < 2 else 0), 0, 255)
pal[..., 3] = 255
claw = np.zeros((20, 10, 4), np.uint8)
for r in range(20): claw[r, :, :3] = np.clip(np.array([22, 18, 24]) + (r / 19) * np.array([60, 55, 64]) + rng.randint(-5, 6, (10, 1)), 0, 255)
claw[..., 3] = 255
for n, t in (('tooth', tooth), ('gum', gum), ('palate', pal), ('claw', claw)):
    if x + t.shape[1] + 2 > AW: x = 2; y += rowh + 3; rowh = 0
    cells[n] = dict(at=(x, y), rect=None, img=t); x += t.shape[1] + 3; rowh = max(rowh, t.shape[0])
AH = y + rowh + 2; atlas = np.zeros((AH, AW, 4), np.uint8)
for c in cells.values():
    (cx, cy), t = c['at'], c['img']; atlas[cy:cy+t.shape[0], cx:cx+t.shape[1]] = t
# the colour runs on past every edge, so nothing pale is drawn in at one
known = (atlas[..., 3] > 90).astype(np.uint8); nearest = cv2.distanceTransformWithLabels(1 - known, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]
lut = np.zeros((nearest.max() + 1, 3), np.uint8); ys, xs = np.where(known); lut[nearest[ys, xs]] = atlas[ys, xs, :3]; hole = known == 0; atlas[hole, :3] = lut[nearest[hole]]
far = cv2.distanceTransform(1 - known, cv2.DIST_L2, 5) > 6; atlas[far] = 0
Image.fromarray(atlas).save(os.path.join(ROOT, 'img', 'hound232.png'), optimize=True)
def uv(cell, px, py):
    c = cells[cell]; return c['at'][0] + (px - c['rect'][0]) * SC, c['at'][1] + (py - c['rect'][1]) * SC
def uvr(cell, u, v):   # 0..1 over a built cell
    c = cells[cell]; h, w = c['img'].shape[:2]; return c['at'][0] + 0.5 + u * (w - 1), c['at'][1] + 0.5 + v * (h - 1)

# ---------------------------------------------------------------- the bones: name, parent, joint (x, row, y)
BONES = [('hip', None, (330, 250, 0)), ('chest', 'hip', (590, 250, 0)), ('neck', 'chest', (740, 270, 0)), ('head', 'neck', (880, 290, 0)), ('jaw', 'head', (945, 432, 0)),
         ('earL', 'head', (958, 172, 50)), ('earR', 'head', (958, 172, -50)), ('tail1', 'hip', (262, 370, 0)), ('tail2', 'tail1', (150, 412, 0))]
for s, q in (('L', 1), ('R', -1)):
    BONES += [('uarm' + s, 'chest', (640, 345, 92 * q)), ('farm' + s, 'uarm' + s, (602, 487, 92 * q)), ('hand' + s, 'farm' + s, (712, 668, 92 * q)),
              ('thigh' + s, 'hip', (312, 235, 68 * q)), ('shank' + s, 'thigh' + s, (346, 425, 68 * q)), ('meta' + s, 'shank' + s, (238, 512, 68 * q)), ('foot' + s, 'meta' + s, (240, 648, 68 * q))]
BI = {b[0]: i for i, b in enumerate(BONES)}
V, T = [], []          # x y z u v u2 v2 w b0 b1 t part ; three to a triangle
PART = dict(hide=0, tooth=1, mouth=2, claw=3, ridge=5)
def vert(x, row, yy, u, v, b0, b1=None, t=0.0, u2=None, v2=None, w=0.0, part=0):
    V.append([x - OX, yy, OZ - row, u, v, u if u2 is None else u2, v if v2 is None else v2, w, BI[b0], BI[b1 or b0], t, part]); return len(V) - 1
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1.0, max(0.0, (v - a) / (b - a))))

# ---------------------------------------------------------------- how deep the body is, along it and round it
tops = np.full(W, -1.0); bots = np.full(W, -1.0); solid = cv2.morphologyEx(MASK['body'], cv2.MORPH_OPEN, np.ones((31, 31), np.uint8))
for cx in range(W):
    r = np.where(solid[:, cx] > 90)[0]
    if len(r): tops[cx], bots[cx] = r[0], r[-1]
k = np.where(tops >= 0)[0]; allx = np.arange(W); tops = np.interp(allx, k, tops[k]); bots = np.interp(allx, k, bots[k])
tops = cv2.GaussianBlur(tops[None].astype(np.float32), (0, 0), 14)[0]; bots = cv2.GaussianBlur(bots[None].astype(np.float32), (0, 0), 10)[0]
WX = [178, 200, 240, 300, 370, 440, 520, 600, 670, 740, 800, 850, 890]; WY = [8, 44, 84, 104, 90, 72, 104, 142, 158, 142, 118, 108, 104]
# the head: across it, half its width at places on the painting (x, row, y): sculpted by hand from the front
HEAD = [(880,130,30),(880,200,88),(880,290,106),(880,380,104),(880,440,86),(930,150,20),(930,175,58),(930,230,86),(930,300,103),(930,370,99),(930,425,84),(930,480,62),(930,520,40),
        (970,170,10),(970,205,52),(970,245,78),(968,275,96),(968,300,99),(972,325,95),(970,360,84),(970,410,76),(965,450,72),(966,500,58),(975,560,40),
        (1000,196,10),(1000,235,50),(998,268,86),(1000,290,88),(1000,312,70),(1002,340,66),(1000,375,62),(1000,402,60),(1000,560,46),(1036,575,30),
        (1024,225,14),(1024,255,44),(1024,285,72),(1024,302,66),(1026,325,46),(1026,350,48),(1026,380,51),(1030,412,50),
        (1060,265,12),(1060,295,34),(1060,320,33),(1060,350,40),(1060,385,45),(1060,425,45),(1085,300,8),(1085,335,20),(1090,365,33),(1090,400,40),(1090,436,40),
        (1120,362,9),(1120,385,25),(1120,410,34),(1120,440,34),(1145,392,8),(1143,412,23),(1140,438,24),(1156,402,3),(1156,424,6)]
from scipy.interpolate import RBFInterpolator
hp = np.array([(a, b) for a, b, _ in HEAD], float); hy = np.array([c for *_, c in HEAD], float); headF = RBFInterpolator(hp, hy, kernel='linear', smoothing=1.5)
def bodyY(x, row):
    x0 = min(max(x, 0), W - 1); t, b = tops[int(x0)], bots[int(x0)]
    if 860 < x < 990: b = min(b, 470 + (x - 860) * 0.9)
    s = ((row - t) / max(8, b - t)) * 2 - 1; y = np.interp(x, WX, WY) * max(0.0, 1 - abs(s) ** 2.9) ** (1 / 2.2)
    y *= 1 + 0.10 * np.sin(x / 23.0) * (0.35 if 500 < x < 640 else 0)      # (the ribs)
    return y
shut = MASK['body'].copy(); cv2.fillPoly(shut, [np.array([(955,400),(1160,426),(1160,600),(1030,600),(955,540)], np.int32)], 255); DB = cv2.distanceTransform((shut > 90).astype(np.uint8), cv2.DIST_L2, 5)
def depth(x, row):
    a = sm(850, 915, x); y = bodyY(x, row) if a < 1 else 0.0
    if a > 0: y = y * (1 - a) + max(0.0, float(headF([[x, row]])[0])) * a
    return y * sm(1.5, 13, DB[min(max(int(row), 0), H-1), min(max(int(x), 0), W-1)])
def sheet(name, step, ydepth, weights, patch, off=0.0, sides=(1, -1), part=0, sgn=None, alpha=None, xr=None):
    """the piece's paint in small squares, both sides of it. weights(x,row)->(b0,b1,t); patch(x,row,y)->(cell,px,py) or None"""
    m = MASK[name]; x0, y0, x1, y1 = box(m)
    if xr: x0, x1 = max(x0, xr[0]), min(x1, xr[1])
    fat = cv2.dilate((m > 60).astype(np.uint8), np.ones((3, 3), np.uint8)); nx, ny = (x1 - x0) // step + 2, (y1 - y0) // step + 2
    Y = np.zeros((ny, nx)); use = np.zeros((ny, nx), bool)
    for j in range(ny):
        for i in range(nx): Y[j, i] = ydepth(x0 + i * step, y0 + j * step)
    for j in range(ny - 1):
        for i in range(nx - 1): use[j, i] = fat[max(0, y0+j*step):y0+(j+1)*step+1, max(0, x0+i*step):x0+(i+1)*step+1].any()
    gx = np.gradient(Y, step, axis=1); gz = np.gradient(Y, step, axis=0)
    for sd in sides:
        ids = {}
        def vid(i, j):
            if (i, j) not in ids:
                x, row = x0 + i * step, y0 + j * step; yy = Y[j, i]; steep = float(np.hypot(gx[j, i], gz[j, i] * 0.6)); w = sm(1.6, 4.2, steep); q = patch(x, row, yy * sd) if (patch and w > 0) else None
                b0, b1, t = weights(x, row, sd); u, v = uv(name, x, row); u2, v2 = (uv(q[0], q[1], q[2]) if q else (u, v)); ids[(i, j)] = vert(x, row, (yy * sd) + off * (sgn or sd), u, v, b0, b1, t, u2, v2, w if q else 0.0, part)
            return ids[(i, j)]
        for j in range(ny - 1):
            for i in range(nx - 1):
                if not use[j, i]: continue
                a, b, c, d = vid(i, j), vid(i+1, j), vid(i+1, j+1), vid(i, j+1)
                T.extend([(a, b, c), (a, c, d)] if sd > 0 else [(a, c, b), (a, d, c)])
def wBody(x, row, sd=1):
    if x > 900 and row > 400:                     # the cheek goes with the jaw, more and more toward the chin
        t = sm(-6, 42, (x - 925) * 0.35 + (row - 432) * 0.93)
        if t > 0 and (x < 992 or row > 480): return 'head', 'jaw', t
    if x < 440: return 'hip', 'hip', 0
    if x < 620: return 'hip', 'chest', sm(440, 620, x)
    if x < 690: return 'chest', 'chest', 0
    if x < 800: return 'chest', 'neck', sm(690, 800, x)
    if x < 830: return 'neck', 'neck', 0
    return 'neck', 'head', sm(830, 905, x)
def pBody(x, row, y):
    if x > 1085: return None
    if x > 900: return ('body', 1010 - abs(y) * 0.6, min(max(row, 215), 265)) if row < 290 else None
    if x > 560: return 'body', 762 - min(abs(y), 118) * 0.95, min(max(row, 170), 440)      # the mane, for the breast
    return 'body', 300 + (min(abs(y), 90)) * 0.7, min(max(row, 130), 380)                  # the haunch, for behind
nT = {}; mark = lambda n: nT.__setitem__(n, len(T))
sheet('body', 17, depth, wBody, pBody, xr=(0, 850)); sheet('body', 11, depth, wBody, pBody, xr=(838, 9999)); mark('body')
# the seam along the top of it, from the root of the tail over the brow and down the nose, where the two sides would leave a gap
raw = np.zeros(W)
for cx in range(W):
    r = np.where(MASK['body'][:, cx] > 90)[0]; raw[cx] = r[0] if len(r) else -1
edge = [(182, 372), (180, 335), (184, 300), (188, 262), (196, 225), (210, 196)] + [(cx, max(raw[max(0, cx-6):cx+7].max(), tops[cx]) + 11) for cx in range(226, 1140, 13)] + [(1141, 398), (1149, 408), (1152, 420), (1149, 432), (1141, 440)]
def seamPaint(cx, r, y_):     # where on the painting the hide between the two sides is taken from
    if cx < 226: return 296 + y_ * 0.5, r + 6
    if cx < 640: return 470 + (cx - 226) * 0.12 + y_ * 0.8, 108 + abs((cx * 0.9) % 90 - 45) * 0.8
    if cx < 880: return 800 + y_ * 0.5, 100 + (cx - 640) * 0.17 + abs(y_) * 0.1
    if cx < 1062: return 965 + abs(y_) * 0.62, 196 + (cx - 880) * 0.42
    if cx < 1141: return 1046 - abs(y_) * 0.75 + (cx - 1062) * 0.2, 348 + (cx - 1062) * 0.42
    return 1118 - abs(y_) * 0.5, 402 + (cx - 1141) * 0.3
cap = []
for cx, r in edge:
    d_ = max(depth(cx, r), depth(cx, r + 7) * 0.92, 16 if cx < 226 else 5); b0, b1, t = wBody(cx, r); row_ = []; nose = cx > 1140; rear = cx < 226
    for s in np.linspace(-1, 1, 7): u, v = uv('body', *seamPaint(cx, r, s * d_)); row_.append(vert(cx + (3 if nose else 0) - (min(16, d_ * 0.4) * (1 - s * s) if rear else 0) + (6 * abs(s) if rear else 0), r - (0 if nose or rear else (1 - s * s) * min(12, d_ * 0.3) - 3 * abs(s)), s * (d_ + 1.5), u, v, b0, b1, t))
    cap.append(row_)
for a, b in zip(cap, cap[1:]):
    for i in range(6): T.extend([(a[i], a[i+1], b[i+1]), (a[i], b[i+1], b[i])])
mark('seam')

# limbs: as deep as they are wide
def limb(name, flat, extra=None):
    m = (MASK[name] > 90).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); d = cv2.distanceTransform(m, cv2.DIST_L2, 5); R = cv2.GaussianBlur(cv2.dilate(d, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))), (0, 0), 12)
    def f(x, row):
        xi, yi = min(max(int(x), 0), W-1), min(max(int(row), 0), H-1); r, dd = max(6.0, R[yi, xi]), max(0.0, min(d[yi, xi] - 4, max(6.0, R[yi, xi]))); return flat * np.sqrt(max(0.0, r*r - (r-dd)**2)) * (extra(x, row) if extra else 1)
    return f
def along(joints):    # which bone, by the nearest stretch between joints, blended about each joint
    def f(x, row, sd):
        q = 'L' if sd > 0 else 'R'
        for n, (jx, jr, dx, dr, r) in enumerate(joints['at']):
            s = (x - jx) * dx + (row - jr) * dr
            if s < r: return joints['b'][n] + q, joints['b'][n+1] + q, sm(-r, r, s)
        return joints['b'][-1] + q, joints['b'][-1] + q, 0
    return f
def unit(a, b): d = np.hypot(b[0]-a[0], b[1]-a[1]); return (b[0]-a[0])/d, (b[1]-a[1])/d
u1, u2_ = unit((640,345),(602,487)), unit((602,487),(712,668))
FW = along(dict(b=['uarm', 'farm', 'hand'], at=[(602,487,(u1[0]+u2_[0])/2,(u1[1]+u2_[1])/2,34),(712,668,.55,.83,24)]))
HWt = along(dict(b=['thigh', 'shank', 'meta', 'foot'], at=[(330,425,-.25,.97,38),(240,512,-.35,.94,26),(240,648,.2,.98,16)]))
for sd in (1, -1):
    def one(nm, wt): return lambda x, row, _s, sd=sd: wt(x, row, sd)
    fp = lambda x, row, y: ('paw', 1030 + y * 0.9, 690 + (row - 725) * 0.7) if row > 690 else ('fore', 640 + (y * 0.8 if row < 560 else y * 0.6) + max(0, row - 500) * 0.42, row)
    hp_ = lambda x, row, y: ('paw', 1030 + y * 0.9, 690 + (row - 690) * 0.8) if row > 655 else ('hind', (285 if row < 420 else 300 if row < 470 else 245) + y * 0.6, row)
    sheet('fore', 17, limb('fore', 0.86, lambda x, r: 1 + 0.35 * sm(690, 740, r)), one('fore', FW), fp, off=92 * sd, sgn=1)
    sheet('hind', 17, limb('hind', 0.8, lambda x, r: 1 + 0.3 * sm(650, 690, r)), one('hind', HWt), hp_, off=68 * sd, sgn=1)
mark('legs')
sheet('tail', 18, limb('tail', 0.9), lambda x, r, s: ('tail1', 'tail2', sm(215, 95, x)), lambda x, r, y: ('tail', 190 + y, r)); mark('tail')
for sd in (1, -1):
    q = 'earL' if sd > 0 else 'earR'; lean = lambda x, r: 9.0 * np.sqrt(max(0, min(1, (985 - x) / 60)))
    m0 = len(V); sheet('ear', 18, lambda x, r: 7.0 * max(0.15, 1 - (985 - x) / 230), lambda x, r, s, q=q: (q, q, 0), None, off=46 * sd, sgn=1)
    for i in range(m0, len(V)):   # laid back and out: away from the skull toward its tip, and dished
        back = (962 - OX) - V[i][0]; V[i][1] += sd * (max(0, back) * 0.5); V[i][2] -= 6
mark('ears')

# ---------------------------------------------------------------- what is built: teeth, mouth, claws, the ridge
def cone(base, tip, r, bone, cell, part, n=5, bend=(0, 0, 0)):
    b, t = np.array(base, float), np.array(tip, float); ax = (t - b) / np.linalg.norm(t - b); s = np.cross(ax, [0.3, 1, 0.2]); s /= np.linalg.norm(s); c = np.cross(ax, s); rings = []
    for k, (f, w) in enumerate(((0, 1), (0.45, 0.78), (0.8, 0.42))):
        ctr = b + (t - b) * f + np.array(bend) * f * (1 - f) * 4; ring = []
        for i in range(n):
            a = i / n * 2 * np.pi; p_ = ctr + (s * np.cos(a) + c * np.sin(a)) * r * w; uu, vv = uvr(cell, (i % n) / n, f); ring.append(vert(p_[0], p_[1], p_[2], uu, vv, bone, part=part))
        rings.append(ring)
    uu, vv = uvr(cell, 0.5, 1); tp = vert(t[0], t[1], t[2], uu, vv, bone, part=part)
    for a, b_ in zip(rings, rings[1:]):
        for i in range(n): j = (i + 1) % n; T.extend([(a[i], a[j], b_[j]), (a[i], b_[j], b_[i])])
    for i in range(n): T.append((rings[-1][i], rings[-1][(i + 1) % n], tp))
# (x, row, y). The upper row hangs from the red of the lip; the lower stands along the jaw
lipU = lambda x: np.interp(x, [985, 1000, 1030, 1060, 1090, 1122, 1142], [410, 404, 412, 428, 436, 442, 440])
wU = lambda x: np.interp(x, [985, 1030, 1060, 1090, 1122, 1142], [58, 47, 42, 37, 31, 17])
for sd in (1, -1):
    for xx, L, r in ((998, 14, 5), (1012, 17, 5.5), (1026, 20, 6), (1041, 24, 6.5), (1058, 40, 8.5), (1074, 22, 6), (1088, 24, 6), (1108, 62, 10.5), (1124, 26, 6.5)):
        cone((xx, lipU(xx) - 6, sd * wU(xx)), (xx - (9 if L > 35 else 3), lipU(xx) + L, sd * (wU(xx) - (4 if L > 35 else 1))), r, 'head', 'tooth', PART['tooth'], bend=(4 if L > 35 else 0, 0, sd * 3))
    for yy, L in ((4.5, 25), (13.5, 29)): cone((1140 - yy * 0.4, 436, sd * yy), (1137 - yy * 0.4, 436 + L, sd * yy), 5.2, 'head', 'tooth', PART['tooth'], n=5)
# the jaw's line: from its corner to the chin, and how wide. t 0..1
JX, JR = (lambda t: np.interp(t, [0, .3, .6, .85, 1], [962, 975, 1000, 1024, 1040])), (lambda t: np.interp(t, [0, .3, .6, .85, 1], [440, 490, 534, 560, 566]))
JW = lambda t: np.interp(t, [0, .3, .6, .85, 1], [70, 60, 48, 38, 26])
for sd in (1, -1):
    for t, L, r in ((.16, 11, 5), (.27, 14, 5.5), (.38, 17, 6), (.49, 20, 6.5), (.6, 18, 6), (.71, 21, 6), (.87, 60, 10.5)):
        nx_, nr_ = 0.86, -0.5; cone((JX(t) - 3, JR(t) + 4, sd * (JW(t) - 5)), (JX(t) + nx_ * L, JR(t) + nr_ * L, sd * (JW(t) - (9 if L > 40 else 4))), r, 'jaw', 'tooth', PART['tooth'], bend=(0, 5 if L > 40 else 0, sd * 3))
    for yy in (4.5, 13.5): cone((1040, 566, sd * yy), (1059, 552, sd * yy), 5, 'jaw', 'tooth', PART['tooth'], n=5)
mark('teeth')
def strip(rows, bone, cell, part, uvs, flip=False, b1=None, t=None):
    ids = [[vert(p_[0], p_[1], p_[2], *uvs(j, i, len(rows), len(r)), bone, b1, (t(j) if t else 0), part=part) for i, p_ in enumerate(r)] for j, r in enumerate(rows)]
    for a, b in zip(ids, ids[1:]):
        for i in range(len(a) - 1): T.extend([(a[i], a[i+1], b[i+1]), (a[i], b[i+1], b[i])])
# the roof of the mouth, up into the dark
rows = []
for xx in (1138, 1120, 1095, 1065, 1035, 1005, 982, 962):
    h = np.interp(xx, [962, 1000, 1060, 1138], [30, 34, 22, 5]); rows.append([(xx, lipU(max(985, xx)) + (3 if xx > 985 else 25) - h * np.sqrt(max(0, 1 - (s*s))), s * wU(max(985, xx)) * 0.97) for s in np.linspace(-1, 1, 7)])
strip(rows, 'head', 'palate', PART['mouth'], lambda j, i, n, m: uvr('palate', i / (m - 1), min(1, j / (n - 2))))
# the red of the lip, inside: a band all the way round, seen from in front
rows = []
for xx in np.linspace(990, 1142, 9): rows.append((xx, lipU(xx), wU(xx)))
for sd in (1, -1): strip([[(a, b - 12, sd * (c + 1.5)), (a, b + 2, sd * (c + 1.0)), (a, b + 5, sd * (c - 6))] for a, b, c in rows], 'head', 'gum', PART['mouth'], lambda j, i, n, m: uvr('gum', j / (n - 1), i / (m - 1)))
strip([[(1147, 428, y_), (1144, 442, y_ * 0.95), (1136, 445, y_ * 0.9)] for y_ in np.linspace(-20, 20, 5)], 'head', 'gum', PART['mouth'], lambda j, i, n, m: uvr('gum', j / (n - 1), i / (m - 1)))
# the floor of the mouth and the tongue on it (the painting's own), and the throat behind
def fuv(j, i, n, m): u, v = (i / (m - 1)), j / (n - 1); return uv('floor', 970 + u * 68, 432 + v * 128)
rows = []
for t in np.linspace(0, 1, 8): rows.append([(JX(t) - 14 + 9 * (1 - s*s) + (12 * np.exp(-(s*3)**2) if 0.1 < t < .85 else 0), JR(t) + 10 - (8 * np.exp(-(s*3)**2) if 0.1 < t < .85 else 0), s * (JW(t) - 5)) for s in np.linspace(-1, 1, 9)])
strip(rows, 'jaw', 'floor', PART['mouth'], fuv)
strip([[(962 + dx, 425 + r * 40 - 25, s * 62) for s in (-1, -.5, 0, .5, 1)] for r, dx in ((0, 0), (0.5, -28), (1.1, -8))], 'head', 'palate', PART['mouth'], lambda j, i, n, m: uvr('palate', i / (m - 1), 0.97), b1='jaw', t=lambda j: j / 2)
for sd in (1, -1): strip([[(JX(t) - 9, JR(t) + 8, sd * (JW(t) + 1)), (JX(t) + 1, JR(t) + 1, sd * (JW(t) - 1)), (JX(t) - 5, JR(t) + 6, sd * (JW(t) - 8))] for t in np.linspace(0, 1, 8)], 'jaw', 'gum', PART['mouth'], lambda j, i, n, m: uvr('gum', j / (n - 1), i / (m - 1)))
mark('mouth')
for sd, q in ((1, 'L'), (-1, 'R')):
    for k, yy in enumerate((-27, -9, 9, 27)):
        out = abs(yy) > 20; cone((812 - (16 if out else 0), 742, sd * 92 + yy * 1.05), (846 - (18 if out else 0), 771, sd * 92 + yy * 1.3), 7.5, 'hand' + q, 'claw', PART['claw'], n=5, bend=(6, -9, 0))
        cone((305 - (12 if out else 0), 686, sd * 68 + yy * 0.85), (332 - (12 if out else 0), 710, sd * 68 + yy * 1.05), 6.5, 'foot' + q, 'claw', PART['claw'], n=5, bend=(5, -8, 0))
mark('claws')
# the ridge: the mane's own ragged edge set across the back, one piece behind another, so that it is torn from in front too
c = cells['spikes']['rect']
for n, xx in enumerate(np.arange(250, 872, 27)):
    t0, b0_ = tops[int(xx)], bots[int(xx)]; mid, hz = (t0 + b0_) / 2, (b0_ - t0) / 2; w = np.interp(xx, WX, WY); big = np.interp(xx, [250, 420, 560, 640, 760, 872], [.5, .7, 1.0, 1.15, 1.05, .8]); b0, b1, tt = wBody(xx, t0); rows = []; N = 13; u0 = (n * 83) % 100
    for v in (0, 1):
        r_ = []
        for i in range(N):
            th = (i / (N - 1) * 2 - 1) * 2.0; ct, st = np.cos(th), np.sin(th); py, pr = np.sign(st) * abs(st) ** 0.72 * w, mid - np.sign(ct) * abs(ct) ** 0.72 * hz; ln = 84 * big * (1.0 if abs(th) < 0.3 else 0.62 if abs(th) < 0.8 else 0.42 + 0.3 * ((i * 7 + n * 5) % 5) / 4) * (1 if v == 0 else -0.3)
            r_.append((xx - (30 * big if v == 0 else 0), pr - ct * ln * (1 if ct > 0 else 0.2) + (abs(st) * ln * 0.35 if v == 0 else 0), py + st * ln * 0.62))
        rows.append(r_)
    fl = n % 2; ids = [[vert(p_[0], p_[1], p_[2], *uv('spikes', c[0] + 6 + (u0 + abs(((N - 1 - i if fl else i) * 27) % 300 - 150)), c[1] + 1 + j * 112), b0, b1, tt, part=PART['ridge'] + (1 if abs(i - (N - 1) / 2) > 2.4 else 0)) for i, p_ in enumerate(r)] for j, r in enumerate(rows)]
    for a, b in zip(ids, ids[1:]):
        for i in range(N - 1): T.extend([(a[i], a[i+1], b[i+1]), (a[i], b[i+1], b[i])])
mark('ridge')

# ---------------------------------------------------------------- out
V = np.array(V, float); T = np.array(T, int)
q = lambda a, k: [int(round(float(v) * k)) for v in a]
ex0, ey0 = uv('body', 966, 298); ex1, ey1 = uv('body', 1030, 330)
out = dict(eye=[int(ex0), int(ey0), int(ex1), int(ey1)], sc=SC, w=AW, h=AH, n=len(V), xyz=q(V[:, :3].reshape(-1), 1), uv=q(V[:, 3:7].reshape(-1), 4), w8=q(V[:, 7], 255), b=[int(v) for v in V[:, 8:10].reshape(-1)], t8=q(V[:, 10], 255), part=[int(v) for v in V[:, 11]], tri=[int(v) for v in T.reshape(-1)],
           bones=[[b[0], -1 if b[1] is None else BI[b[1]], b[2][0] - OX, b[2][2], OZ - b[2][1]] for b in BONES])
with open(os.path.join(ROOT, 'js', 'hound232-mesh.js'), 'w') as f:
    f.write("// hound232-mesh: what the hound's painting is hung on (written by tools/art/hound232/cut.py; do not edit by hand)\n'use strict';\nconst HOUND232_MESH = " + json.dumps(out, separators=(',', ':')) + ";\nif (typeof module !== 'undefined' && module.exports) module.exports = HOUND232_MESH;\n")
print('verts', len(V), 'tris', len(T), nT, 'atlas', AW, AH, os.path.getsize(os.path.join(ROOT, 'img', 'hound232.png')) // 1024, 'KB; mesh', os.path.getsize(os.path.join(ROOT, 'js', 'hound232-mesh.js')) // 1024, 'KB')
