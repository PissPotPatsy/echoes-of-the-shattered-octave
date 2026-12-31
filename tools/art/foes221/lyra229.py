#!/usr/bin/env python3
"""Phase 229: Lyra Ashgrove, taken apart. Her paintings are made into the pieces that js/figs229b.js moves: each whole, with what the painting
hides behind another thing painted in from the same cloth.

  tools/art/foes221/lyra229.sh                 all of it, after a painting is changed (this file, then bake.js still and bake.js poses)
  python3 tools/art/foes221/lyra229.py [look-folder]

A NEW PAINTING of her goes in by putting it in src/ under the old one's name and running lyra229.sh:
  src/lyra.png        in her mother's shawl      src/lyra_coat.png   in the stained shift and Vane's coat
  src/lyra_shift.png  in the clean white shift, with the gorget and sandals. NOT PAINTED YET: until that file is there the third dress is made
                      out of the other two (below, "the shift"); once it is there (with a src/lyra_shift-outline.png) it is cut like them.
  Look at what it made (the look-folder): if the cut sits wrong, say by hand how the painting lies, `lay=(right, down, larger)` in its row of TABLE.
  src/<name>-outline.png is the figure's own outline, white on black, as it was cut and approved. A painting of any size is laid over the
  outline by its shape (never by its colours), and where the new edge runs a little to one side of the old, the new one is found there.
Everything that depends on where a thing is in a painting is in TABLE and nowhere else: x and y in the outline's own box, 340 rows from her
hair to her soles. The eyes and the mouth are looked for within four rows of where TABLE has them. No colour is written down for her cloth, skin
or hair: each is taken from the patch of the painting that TABLE names.
Writes cut/lyra.png and cut/lyra_coat.png (the still sprites, 170 rows), cut/lyra-parts.png (the pieces, 340 rows to her height) and the
table of them, between the two PARTS lines of js/figs229b.js; and her face for talk, img/p_lyra.jpg, with its row in js/portraits.js, and img/face_7.jpg. With a folder: pictures to look at (the cut over a flat ground; the pieces).
"""
import hashlib, json, os, re, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); S = 3; H = 340
f32 = lambda a: np.asarray(a, np.float32)

# ================================================================ TABLE: every place in the paintings
TABLE = {
  'lyra': dict(
    of='ad493874', middle=62.8,                      # of: the painting this outline was drawn on (its sha1); middle: the line down the middle of her
    head=[(40, 0), (88, 0), (88, 33.6), (76, 36), (74.4, 41), (73.4, 44), (73, 50), (71.4, 57), (69, 61), (65, 64.6), (62, 65), (57, 62), (53, 57.6), (50.6, 53), (50.2, 49), (51.6, 46.6), (52.6, 43), (52, 38), (48, 36.6), (40, 36)],
    hair=[(40, 0), (88, 0), (88, 34), (77, 40), (49, 40), (40, 36)], nape=[(45, 30), (80, 30), (74, 42), (51, 42)], bun=(62.6, 33, 9.5, 8), hairPatch=(52, 2, 75, 7),
    eyes=((55.8, 24.8), (69.2, 24.5)), mouth=(63.8, 39), chin=47,
    neck=[(50, 46), (75, 46), (73, 54), (70.6, 59), (65, 64), (61, 64.6), (56, 61), (52, 57), (50, 52)],
    shawl=[(52, 43), (49, 44), (44, 46), (37, 48), (28, 57), (21, 65), (16, 78), (9, 90), (12, 97), (16, 95.6), (22, 91.8), (30, 88.4), (36, 86.8), (38, 88.2), (45, 87.6), (51, 86.6), (54.4, 86.4), (53, 92), (51.6, 98), (47.6, 101), (47, 104.4), (49.4, 107.4), (52, 106.4), (53, 112), (52, 120), (53.6, 126), (55.6, 130.4), (58, 134), (60.4, 130), (62, 122), (65, 114), (64.8, 107), (62, 102), (61, 95), (61, 90), (64.4, 89), (63, 94), (62.4, 99), (64.4, 102), (67.6, 104.6), (69, 110.6), (71.6, 110), (74, 111.4), (76, 106), (74.8, 101), (74.8, 95), (73, 89), (71.6, 84.8), (75, 85.2), (83, 87.2), (92, 91.2), (100, 93.2), (106, 97), (110, 100.4), (114, 103), (116, 94), (114, 78), (109, 69), (104, 60), (95, 53), (86, 49), (82, 43), (74, 40), (73.4, 44), (73, 50), (71.4, 57), (69, 62), (67, 67), (66, 72.4), (62, 71.4), (58, 72), (56, 69), (54, 63), (51, 56.6), (50, 50), (51.6, 46.6)],
    shawlBack=[(52, 43), (44, 47), (37, 50.4), (30, 57), (24, 64), (20.6, 73), (17, 81), (13, 89), (13, 95), (24, 103), (38, 120), (51.4, 138), (63, 151), (75, 138), (89, 121), (103, 105), (114, 101.4), (113, 92), (112.6, 80), (107, 68), (99, 58), (92, 53), (84.4, 50), (81.6, 45), (74, 42)],
    woolPatch=(26, 70, 42, 82), clothPatch=(37, 91, 47, 113),
    bodice=[(53, 50), (47, 56), (39, 60), (34.4, 66), (33.8, 76), (34, 92), (34.6, 106), (38, 118), (39.2, 121), (36, 129), (91, 129), (87.4, 121), (90.4, 112), (91.6, 104), (92, 92), (92.4, 76), (91.6, 66), (87, 60), (79, 56), (73, 50)],
    waist=121, band=[(39.4, 121), (87, 121), (95, 131), (99, 140), (27, 140), (31, 131)], overSkirt=[(51, 119), (64.6, 119), (62.4, 128), (59.6, 135), (56, 135.4), (53.4, 129)],   # (what lies over the front of the skirt: the end of the shawl)
    key=[[(41.6, 122), (46, 124), (44, 132), (42.6, 142), (44, 148), (43.6, 152), (41.4, 160.6), (38.6, 160.6), (36.4, 152), (36.2, 148), (39.6, 144)]],    # the key on its cord: before her, and not behind her as well
    below=[[(0, 292.6), (132, 292.6), (132, 340), (0, 340)], [(59.6, 287.4), (68.6, 286.6), (68.6, 293), (59.6, 293)]],                       # (what is not skirt any more)
    boots=dict(top=294, R=(35, 62), L=(66, 98)),
    arms={'R': [(0, 86), (33.6, 86), (33.4, 100), (32.6, 112), (28, 130), (25, 146), (17, 160), (17, 204), (0, 204)], 'L': [(92.2, 86), (131, 86), (131, 204), (113, 204), (111, 180), (107, 160), (102.6, 149.6), (99, 136), (95.4, 118), (93.4, 108)]},
    joints={'R': ((35, 68), (18.6, 121), (7.4, 172), (9.4, 199)), 'L': ((90.6, 68), (109, 121), (121.2, 172), (120.4, 199))},              # shoulder, elbow, wrist, and which way the hand goes on
    shown=(0.54, 0.99), sleeve=(13, (11.4, 11.6, 11, 10.2)), cuff=25, skinPatch={'R': (6, 152, 13, 164), 'L': (113, 154, 121, 166)}, handPatch={'R': (9, 177, 14, 190), 'L': (117, 172, 125, 190)}, ragPatch=(3, 176, 8, 185)),
  'lyra_coat': dict(
    of='ca81434f', middle=65.2,
    head=[(38, 0), (94, 0), (93, 54), (90, 60), (84, 66), (78, 66), (76, 58), (73.6, 58.4), (69, 60), (64, 60.4), (58, 58.6), (54, 55), (52, 52), (50, 58), (49, 66), (40, 66), (36, 56)],
    hair=[(48.8, 8), (45.2, 17), (42.2, 27), (40.4, 38), (39.8, 54), (44.8, 66), (53.8, 76), (64.8, 79), (76.8, 76), (85.8, 66), (90.8, 52), (90.2, 40), (87.8, 29), (84.4, 19), (80.8, 9)], fall=[(40.4, 40), (90.2, 40), (89.8, 60), (86.8, 84), (43.8, 84), (40.8, 60)], hairPatch=(55, 2, 76, 7),
    eyes=((57.6, 24.2), (71.2, 24)), mouth=(65, 38.4), chin=46.2, mark=(73.4, 45.8, 3), strands=(([(48.8, 40), (52.8, 62), (49.2, 82)], 6.4), ([(45.8, 46), (45.2, 62), (47.4, 74)], 5), ([(80.4, 42), (78.2, 60), (81.2, 77)], 5.4), ([(84.8, 46), (86.4, 66), (83.2, 87)], 6)),                                                     # mark: where the wire was, "under her jaw"
    neck=[(54, 49), (75.6, 49), (75.6, 57), (68, 60.4), (64, 60.6), (57, 58)],
    sleeves={'R': [(0, 60), (33, 60), (29, 72), (27, 88), (27, 110), (26.4, 130), (24.4, 148), (21.4, 160), (20.4, 174), (16, 176.4), (0, 176.4)], 'L': [(135, 60), (98, 60), (101, 76), (103, 92), (105, 112), (107, 130), (109, 150), (110, 168), (109.6, 176.6), (135, 176.6)]},
    hands={'R': [(3, 175), (19.8, 174.6), (20, 190), (19.4, 206), (10, 206), (3, 196)], 'L': [(109.4, 174.6), (125, 174.6), (125, 207), (109, 207)]},
    bodice=[(54, 50), (45, 54), (36, 58), (30, 63), (27, 74), (26.6, 92), (26.8, 112), (27, 129), (104.6, 129), (104, 112), (103, 92), (102, 78), (99, 66), (93, 59), (86, 54), (76, 50)],
    waist=119, foot=298, hem=270,                                                                                                            # hem: where the coat ends and the shift goes on
    behind=[(27, 119), (104, 119), (109, 150), (113.6, 190), (117, 209), (14, 209), (17.6, 190), (22, 150)],                                  # the coat's own line where her arms hang over it
    opening=[(51, 58), (80, 58), (78, 100), (78.6, 130), (79.6, 152), (78.6, 180), (75, 215), (72.4, 270), (54, 270), (54.6, 200), (52.6, 150), (51.6, 120), (53, 90)],                      # the front of the shift between its two sides
    below=[[(41.6, 289.6), (43, 287), (54, 287.4), (60, 293), (62, 293), (62, 340), (34, 340), (34, 292)], [(72, 286.6), (78, 286), (90, 290), (100, 293), (135, 293), (135, 340), (70, 340), (70, 292)], [(60, 293.6), (74, 293.6), (74, 340), (60, 340)]],
    lap=((60, 61), (105, 60), (200, 58), (280, 60)), vee=[(54.8, 50), (75.8, 50), (74.8, 60), (66.8, 78), (62.8, 74), (55.8, 62)], shiftPatch=(58, 205, 66, 235), backPatch=(40, 165, 51, 186), belt=(127, 19),
    joints={'R': ((30, 74), (16.6, 122), (11.4, 173), (11.4, 203)), 'L': ((101, 74), (113.6, 122), (118.6, 173), (115.6, 203))}, shown=(0.16, 1.05), sleeve=(16, (11.4, 12, 11.6, 11.4))),
  # the clean white shift, when it is painted: the same places as `lyra`, where they are not named here. Measure these on its own outline
  'lyra_shift': dict(of='', middle=65.6, head=None, arms=None, joints=None),
}
ARM = 57   # rows from shoulder to elbow and from elbow to wrist: both her arms, in every dress


# ================================================================ a painting, laid over its outline
def painting(name, look):
    t = TABLE[name]; path = os.path.join(HERE, 'src', name + '.png'); im = cv2.imread(path); ol = cv2.imread(os.path.join(HERE, 'src', name + '-outline.png'), 0); same = t['of'] and hashlib.sha1(open(path, 'rb').read()).hexdigest().startswith(t['of'])
    ys, xs = np.where(ol > 127); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; k = H * S / (y1 - y0); W = -(-int(round((x1 - x0) * k)) // S) * S
    box = f32([[1 / k, 0, x0], [0, 1 / k, y0]]); out = lambda src, M, f=cv2.INTER_CUBIC: cv2.warpAffine(src, M, (W, H * S), flags=f | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    m = (out(ol, box, cv2.INTER_LINEAR) > 127).astype(np.uint8); r = ol.shape[0] / im.shape[0]
    if r < 1: im = cv2.resize(im, None, fx=r, fy=r, interpolation=cv2.INTER_AREA)   # a larger painting is brought down to the outline's size first, cleanly
    s = im.shape[0] / ol.shape[0]; A = f32([[s, 0, 0], [0, s, 0]])
    if not same:   # another painting over the same outline: how it lies is found from the shape of what is not ground, against the shape of the outline
        g = cv2.GaussianBlur(cv2.resize(im, (ol.shape[1], ol.shape[0]), interpolation=cv2.INTER_AREA), (3, 3), 0); lab = f32(cv2.cvtColor(g, cv2.COLOR_BGR2LAB)); edge = np.concatenate([lab[:, 3:22], lab[:, -22:-3]], 1); d = np.sqrt((((lab - cv2.GaussianBlur(np.median(edge, 1)[:, None], (1, 41), 0)) * f32([0.55, 1.5, 1.5])) ** 2).sum(2))
        a, b = [cv2.GaussianBlur(f32(q), (0, 0), 6) for q in (np.clip(d / 40, 0, 1), ol > 127)]; M = np.eye(2, 3, dtype=np.float32); use = np.full(ol.shape, 255, np.uint8); use[y0 + int((y1 - y0) * 0.82):] = 0   # (not by her feet: a shadow lies there)
        try: _, M = cv2.findTransformECC(b, a, M, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), use, 5)
        except cv2.error: print(name, 'could not be laid over its outline by its shape: laid as it is')
        if t.get('lay'): dx, dy, k2 = t['lay']; M = f32([[k2, 0, dx], [0, k2, dy]])   # (said by hand in TABLE: moved so far, in the outline's own pixels, and so much larger)
        print(name, 'is new: laid over its outline, moved', np.round(M[:, 2], 1), 'and scaled', np.round([M[0, 0], M[1, 1]], 3)); A = f32(np.array(A) @ np.vstack([M, [0, 0, 1]]))
    M = f32(np.array(A) @ np.vstack([box, [0, 0, 1]])); I = out(im, M)
    if not same:   # and its own edge, looked for within a few rows of the old one
        n = 4 * S; q = np.where(m > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8); q[cv2.erode(m, np.ones((n, n), np.uint8)) > 0] = cv2.GC_FGD; q[cv2.dilate(m, np.ones((n, n), np.uint8)) == 0] = cv2.GC_BGD; cv2.grabCut(I, q, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
        m = cv2.morphologyEx(((q == 1) | (q == 3)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); c, l, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); m = np.isin(l, [i for i in range(1, c) if st[i, 4] > st[1:, 4].max() * 0.004]).astype(np.uint8)
    # the colours at the edge are taken from a little inside it (the ground bleeds into the last of the paint)
    e = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=3); near = cv2.GaussianBlur(f32(I) * e[..., None], (0, 0), 3) / np.maximum(cv2.GaussianBlur(f32(e), (0, 0), 3), 1e-4)[..., None]; I = np.where(((m > 0) & (e == 0))[..., None], near, f32(I))
    if look: cv2.imwrite(os.path.join(look, name + '.png'), np.where(m[..., None] > 0, I, f32([110, 140, 120])).astype(np.uint8))
    return I, m


# ================================================================ what the pieces are made with
def poly(shape, *ps):
    m = np.zeros(shape[:2], np.uint8)
    for p in ps: cv2.fillPoly(m, [np.round(f32(p) * S).astype(np.int32)], 1, cv2.LINE_8)
    return m
grid = lambda sh: np.mgrid[0:sh[0], 0:sh[1]].astype(np.float32) / S
bell = lambda d, w: np.exp(-(d / w) ** 2)


def fill(rgb, hole, own):
    """cloth painted in where another thing lay: row by row, between what is on either side of it, with the grain of the cloth put back"""
    out = rgb.copy(); o = f32(own); lo = cv2.GaussianBlur(rgb * o[..., None], (0, 0), 5) / np.maximum(cv2.GaussianBlur(o, (0, 0), 5), 1e-3)[..., None]; hi = (rgb - lo) * o[..., None]
    for y in range(rgb.shape[0]):
        xs = np.where(hole[y])[0]
        if not len(xs): continue
        ok = np.where(own[y] & (1 - hole[y]))[0]
        if not len(ok): continue
        a = ok[ok < xs[0]]; b = ok[ok > xs[-1]]; ca = lo[y, a[-6]] if len(a) > 8 else None; cb = lo[y, b[5]] if len(b) > 8 else None
        if ca is None and cb is None: ca = cb = lo[y, ok].mean(0)
        ca = cb if ca is None else ca; cb = ca if cb is None else cb; u = ((xs - xs[0] + 1) / (len(xs) + 1))[:, None]; u = u * u * (3 - 2 * u); out[y, xs] = ca * (1 - u) + cb * u + hi[y, ok[np.arange(len(xs)) % len(ok)]]
    return out


def patch(I, box): x0, y0, x1, y1 = box; return I[int(y0 * S):int(y1 * S), int(x0 * S):int(x1 * S)]
def tooth(I, box, shape, soft):   # a clean patch of a cloth: its colour, and what is fine in it laid over a whole piece
    t = patch(I, box); m = t.mean((0, 1)); t = t - cv2.GaussianBlur(t, (0, 0), soft); t = np.concatenate([np.concatenate([t, t[:, ::-1]], 1), np.concatenate([t[::-1], t[::-1, ::-1]], 1)], 0); return m, np.tile(t, (shape[0] // t.shape[0] + 1, shape[1] // t.shape[1] + 1, 1))[:shape[0], :shape[1]]


PARTS = {}
def small(rgb, m, n, rim, sharp=0.6, sides=True):
    h2, w2 = m.shape[0] // n, m.shape[1] // n; m = f32(m[:h2 * n, :w2 * n]); rgb = rgb[:h2 * n, :w2 * n]; a = cv2.resize(m, (w2, h2), interpolation=cv2.INTER_AREA); e = cv2.erode(m, np.ones((3, 3), np.uint8)) + m * 0.02; k = cv2.resize(e, (w2, h2), interpolation=cv2.INTER_AREA)
    c = cv2.resize(rgb * e[..., None], (w2, h2), interpolation=cv2.INTER_AREA) / np.maximum(k, 1e-4)[..., None]; keep = (a > 0.46).astype(np.uint8); f = f32(keep); b = cv2.GaussianBlur(c * f[..., None], (0, 0), 0.9) / np.maximum(cv2.GaussianBlur(f, (0, 0), 0.9), 1e-3)[..., None]; c = np.clip(c + sharp * (c - b), 0, 255)
    q, l, st, _ = cv2.connectedComponentsWithStats(keep, connectivity=8); keep[np.isin(l, [i for i in range(1, q) if st[i, 4] < 12])] = 0; K = keep > 0; L = K & ~(np.roll(K, 1, 1) & np.roll(K, -1, 1)); L = L if sides else L | (K & ~(np.roll(K, 1, 0) & np.roll(K, -1, 0))); return np.dstack([np.where(L[..., None], c * rim, c), K * 255.0]).astype(np.uint8)
def put(name, rgb, m, rim=0.74):   # a piece, at twice the game's size: its sides darkened a little, as the game's cut-outs are, and never its cut ends
    l = rgb @ f32([0.114, 0.587, 0.299]); rgb = rgb * (np.where(l > 150, 150 + (l - 150) * 0.55, l) / np.maximum(l, 1))[..., None]   # (white wool is no lamp: in full sun, in the 3D view, what is brightest in her clothes would glow)
    s = small(rgb, m, S, rim); ys, xs = np.where(s[..., 3]); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; PARTS[name] = (s[y0:y1, x0:x1], int(x0), int(y0))


def strip(rgb, m, a, b, half, up, dn, L, real=None):
    """a length of an arm straightened: from joint a to joint b, laid down a column with a at row `up` and L rows from joint to joint. real: (from, to),
    the share of it that is painted; before and after that it is the nearest of the same cloth, folded back"""
    a, b = f32(a) * S, f32(b) * S; d = b - a; n = np.hypot(*d); u = d / n; v = (u[1], -u[0]); k = n / (L * S); Y, X = np.mgrid[0:(up + L + dn) * S, 0:2 * half * S].astype(np.float32); s = (Y - up * S) / (L * S)
    if real: r0, r1 = real; w = r1 - r0; q = np.abs(np.mod(s - r0, 2 * w)); s = np.where((s < r0) | (s > r1), np.where(q > w, 2 * w - q, q) + r0, s)
    t = X - half * S; mx = f32(a[0] + u[0] * s * n - v[0] * t * k); my = f32(a[1] + u[1] * s * n - v[1] * t * k); return cv2.remap(rgb, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), (cv2.remap(f32(m), mx, my, cv2.INTER_LINEAR) > 0.5).astype(np.uint8)


def sleeve(I, m, t, j):   # the upper arm, whole up to the shoulder: its width from TABLE, its cloth from the part of it that shows
    half, w = t['sleeve']; c, q = strip(I, m, j[0], j[1], half, 12, 9, ARM, t['shown']); Y, X = grid(q.shape); W = np.interp(Y, [0, 12, 40, 78], w); full = (np.abs(X - half) < W).astype(np.uint8); r = max(half - 1.4, 11.6); full &= (((np.hypot(X - half, Y - 12) < r) | (Y > 12)) & ((np.hypot(X - half, Y - 67) < r - 0.2) | (Y < 67))).astype(np.uint8); q = cv2.erode(q, np.ones((7, 7), np.uint8)); return fill(c, full & (1 - q), full & q), full


def arms(I, m, t, d, over=None):   # both arms: the sleeve, the forearm. m: each arm's own part of the painting. over: what lies over the top of a sleeve
    for k in 'RL':
        j = t['joints'][k]; c, q = sleeve(I, m[k], t, j); put('armU%s%s' % (k, d), over(c, k) if over else c, q); c, q = strip(I, m[k], j[1], j[2], 17 if d == 'B' else 16, 9, 4 if d == 'B' else 3, ARM); q = cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); put('armF%s%s' % (k, d), c, q)


def find(I, at, dx, dy):   # the darkest small spot near a place: an eye, or the line of the mouth
    dx, dy = int(dx * S), int(dy * S); g = cv2.GaussianBlur(I @ f32([0.114, 0.587, 0.299]), (0, 0), 1.4 * S); x, y = int(at[0] * S), int(at[1] * S); q = g[y - dy:y + dy + 1, x - dx:x + dx + 1]; Y, X = np.unravel_index((q + 4 * np.hypot(*np.mgrid[-dy:dy + 1, -dx:dx + 1]) / S).argmin(), q.shape); return (x - dx + X) / S, (y - dy + Y) / S


SEEN = {}   # (each head, and each face it can have: for its side)
def faces(I, m, t, d):
    """her face as it is when she sings, hums, is in pain, and looks down: the painted one, with the jaw let down, the mouth open, the lids shut"""
    SEEN[d] = {'': I}; E = [find(I, e, 1.6, 2) for e in t['eyes']]; X0, Y0 = t['mouth'][0], find(I, t['mouth'], 1, 4)[1]; chin = t['chin'] + (Y0 - t['mouth'][1]); y, x = grid(m.shape); print(d, 'eyes', np.round(E, 1).tolist(), 'mouth', round(X0, 1), round(Y0, 1))
    skin = cv2.GaussianBlur(I, (0, 0), 2)[int((Y0 + 5) * S), int(X0 * S)]; lips = cv2.GaussianBlur(I, (0, 0), 1.2)[int((Y0 + 1.4) * S), int(X0 * S)] * 0.92; dark = skin * f32([0.15, 0.15, 0.25]); r = poly(m.shape, [(X0 - 13.4, E[0][1] - 5), (X0 + 13.4, E[0][1] - 5), (X0 + 11.6, chin - 3), (X0 + 10, chin + 7), (X0 - 10, chin + 7), (X0 - 11.6, chin - 3)]) & m
    for name, jaw, shut, om in (('sing', 1.9, 0.12, (2.2, 1.9)), ('hum', 0.6, 0.85, (2.3, 0.7)), ('pain', 1.2, 1, (3.0, 1.2)), ('down', 0, 0.6, None), ('whistle', 0.5, 0.3, (1.15, 0.95))):
        J = I.copy()
        if jaw: w = np.sqrt(np.clip(1 - ((x - X0) / 15) ** 2, 0, 1)); ny = np.where((y > Y0) & (y < chin + 7), y - jaw * w * np.where(y < chin, 1, np.clip(1 - (y - chin) / 7, 0, 1)), y); J = cv2.remap(J, f32(x * S), f32(ny * S), cv2.INTER_LINEAR)
        if om:   # not a hole: an opening with soft edges, the dark of it warm, taller than it is wide when she sings, the upper lip lifted off a line of teeth
            hw, hh = om; cy = Y0 + hh * 0.72; q = np.sqrt((np.abs(x - X0) / hw) ** 2.2 + (np.abs(y - cy) / hh) ** 2.2); rim = (bell(q - 1.32, 0.34) * 0.26)[..., None]; J = J * (1 - rim) + lips * rim; a = np.clip((1.1 - q) / 0.35, 0, 1)[..., None]; deep = dark * (1 + 0.5 * np.clip((y - cy) / hh, 0, 1))[..., None] + skin * f32([0.2, 0.2, 0.34]) * (bell(y - cy - hh * 0.62, hh * 0.34) * bell(x - X0, hw * 0.8))[..., None]; J = J * (1 - a) + deep * a
            if name == 'sing': te = (np.clip(1 - np.abs(x - X0) / (hw * 0.8), 0, 1) ** 0.4 * bell(y - cy + hh * 0.62, 0.55) * a[..., 0] * 0.5)[..., None]; J = J * (1 - te) + skin * f32([1.5, 1.32, 1.16]) * te
            if name == 'whistle': pu = (bell(np.abs(x - X0) - 3.1, 0.7) * bell(y - Y0, 2.0) * 0.24)[..., None]; J = J * (1 - pu)
        for ex, ey in E if shut else []: a = (np.clip((1.25 - ((x - ex) / 5) ** 2 - ((y - ey) / 2.7) ** 2) / 0.45, 0, 1) * shut)[..., None]; lid = (I[int((ey - 5.6) * S), int(ex * S)] + I[int((ey + 5) * S), int(ex * S)]) / 2; J = J * (1 - a) + lid * (0.9 - 0.12 * (y - ey) / 2.7)[..., None] * a; J = J * (1 - 0.5 * (bell(y - ey - 1.5 + 0.05 * (x - ex) ** 2, 0.75) * (np.abs(x - ex) < 4.4) * shut))[..., None]
        put('f_' + name + d, J, r, rim=1); SEEN[d][name] = J
    return E, (X0, Y0)


def hair(shape, t, d):   # her hair from behind, in the colour of the hair in front: put up in a knot, or combed out
    y, x = grid(shape); c = patch(d['I'], t['hairPatch']).reshape(-1, 3); c = c[np.argsort(c.sum(1))[:len(c) * 3 // 4]].mean(0); mid = t['middle']; rs = np.random.RandomState(7)
    n = cv2.GaussianBlur(f32(rs.normal(0, 1, shape[:2])), (0, 0), sigmaX=1.5, sigmaY=34); n = n / n.std(); w = x + 1.5 * np.sin(y / 15 + x / 7) + 0.8 * np.sin(y / 6.5 + x / 3); n = cv2.remap(f32(n), f32(w * S), f32(y * S), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); lock = np.sin(w * 0.42) * 0.5 + np.sin(w * 0.23 + 1) * 0.5   # locks, and in them hairs: no two alike, and none straight
    l = 0.8 + 0.1 * n + 0.12 * lock + 0.62 * bell(y - 9 - 0.012 * (x - mid) ** 2, 6) * (0.7 + 0.15 * n)
    if 'bun' in t: bx, by, rx, ry = t['bun']; q = np.hypot((x - bx) / rx, (y - by) / ry); l = np.where(q < 1, np.clip(1.15 - q * 0.6, 0, 2) * (0.95 + 0.16 * np.sin(np.arctan2(y - by, x - bx) * 2 + q * 7) + 0.07 * n), np.where(q < 1.14, l * 0.45, l))
    return l[..., None] * c


def ends(shape, t, base, seed):   # where combed hair stops: a lock here lower than the one beside it, each to a point
    y, x = grid(shape); rs = np.random.RandomState(seed); e = np.full(shape[1], -1e9, np.float32); X = np.arange(shape[1]) / S
    for cx in np.arange(t['middle'] - 32, t['middle'] + 32, 4.6): cx = cx + rs.uniform(-1.4, 1.4); w = rs.uniform(2.6, 4.4); e = np.maximum(e, base(cx) + rs.uniform(-6.5, 5) - 7.0 * np.abs((X - cx) / w) ** 1.7)
    return (y < np.maximum(e[None, :], base(x) - 9)).astype(np.uint8)


def profile(I, t, d, down):
    """her head from the side, front to the right, column 40 the middle of it: the painted face carried round to her ear as a round thing is seen from there, her ear, and the
    hair drawn back to the knot, or (down) combed out over her ear and falling"""
    h, w = 92 * S, 80 * S; y, x = grid((h, w)); X = x - 40; X0 = t['mouth'][0]; c = patch(d['I'], t['hairPatch']).reshape(-1, 3); c = c[np.argsort(c.sum(1))[:len(c) * 3 // 4]].mean(0)
    co = np.clip((X - 3.4) / 17.6, 0, 1); f = cv2.remap(f32(I), f32((X0 - np.interp(y, [0, 32, 40, 47, 92], [14.2, 14, 10.6, 5, 5]) * np.sqrt(1 - co * co)) * S), f32(y * S), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); f = f * (0.8 + 0.2 * np.clip((X + 4) / 16, 0, 1))[..., None]   # (lit from before her)
    ch = t['chin']; nk = patch(d['I'], (X0 - 7, 51, X0 + 5, 56)).mean((0, 1)); sk = patch(d['I'], (X0 - 9, 32, X0 - 6, 36)).mean((0, 1)); jaw = ch - 1 - np.clip(16 - X, 0, 30) * 0.42; u = np.clip((y - jaw) / 2.2, 0, 1)[..., None]
    side = np.clip((5.5 - X) / 5, 0, 1)[..., None]; f = f * (1 - side) + sk * (0.86 + 0.012 * np.clip(X + 6, -8, 8))[..., None] * side; f = f * (1 - u) + nk * (0.66 + 0.2 * np.clip((y - jaw - 3) / 12, 0, 1) + 0.012 * X)[..., None] * u
    ex, ey = 1.2, 30.6; q = np.hypot((x - 40 - ex) / 3.1, (y - ey) / 4.9); a = np.clip((1.05 - q) / 0.12, 0, 1)[..., None]; f = f * (1 - 0.3 * bell(q - 1.1, 0.16))[..., None]; f = f * (1 - a) + sk * (0.98 - 0.36 * bell(q - 0.45, 0.2) * (X > ex - 2) + 0.1 * bell(q - 0.85, 0.12))[..., None] * a   # her ear
    rs = np.random.RandomState(11); n = cv2.GaussianBlur(f32(rs.normal(0, 1, 8192)), (0, 0), 3).ravel(); n = n / n.std()
    if down: line = np.interp(y, [0, 9, 13, 18, 24, 40, 60, 92], [30, 15, 11, 8.6, 7, 5.4, 6.4, 7]); hm = X < line + 0.5 * np.sin(y * 0.6); v = X + 1.6 * np.sin(y / 14) + 0.5 * np.sin(y / 5) + np.clip(16 - y, 0, 16) ** 1.5 * 0.35 * np.sign(X + 6) * 0.4; l = 0.8 + 0.16 * n[(np.abs(v * 26 + 900) % 8192).astype(int)] + 0.3 * bell(y - 13 - 0.02 * X * X, 6)
    else:
        line = np.interp(y, [0, 9, 13, 18, 23, 26, 28.4, 34, 36, 40, 45, 50], [30, 15, 11, 8.6, 7.4, 5, 0.4, -2.4, -3.4, -8, -13, -40]); hm = X < line + 0.4 * np.sin(y * 0.9); v = np.arctan2(y - 34, X + 34) * 46 + 1.2 * np.sin(X / 5); l = 0.78 + 0.17 * n[(np.abs(v * 26 + 900) % 8192).astype(int)] + 0.42 * bell(y - 9 - 0.012 * (X + 4) ** 2, 5.5) * (1 + 0.2 * n[(np.abs(v * 26 + 900) % 8192).astype(int)])   # (drawn back from her brow, over the top of the ear, down to the knot)
        bx, by, br = -23, 33, 9.4; q = np.hypot((X - bx) / br, (y - by) / br); l = np.where(q < 1, (1.05 - 0.55 * q * q) * (0.94 + 0.13 * np.sin(np.arctan2(y - by, X - bx) * 2 + q * 8)), np.where((q < 1.16) & (X < 0), l * 0.5, l)); hm = hm | (q < 1)
    k = cv2.GaussianBlur(f32(hm), (0, 0), 0.5 * S)[..., None]; f = f * (1 - 0.3 * np.clip(cv2.GaussianBlur(f32(hm), (0, 0), 1.6 * S) - hm, 0, 1))[..., None]; return f * (1 - k) + (np.clip(l, 0.3, 1.5)[..., None] * c) * k


def crown(I, t, a, b):
    """the top of her head, seen from above: the parting from the brow back, the hair drawn down to either side of it. a, b: half its width and its length"""
    h, w = int(2 * b + 2) * S, int(2 * a + 2) * S; y, x = grid((h, w)); x = x - a - 1; y = y - b - 1; c = patch(I, t['hairPatch']).reshape(-1, 3); c = c[np.argsort(c.sum(1))[:len(c) * 3 // 4]].mean(0); q = np.hypot(x / a, y / b); rs = np.random.RandomState(3); front = np.clip((y + b * 0.15) / (b * 0.6), 0, 1); u = y * 0.8 + 0.055 * x * x * np.sign(-1) + 0.6 * np.sin(x * 0.5)
    n = cv2.GaussianBlur(f32(rs.normal(0, 1, 4096)), (0, 0), 3).ravel(); n = n / n.std(); n = n[(np.abs(u * 14 + (x > 0) * 900) % 4096).astype(int)]; l = (0.92 + 0.13 * n + 0.6 * bell(q - 0.55, 0.2) * (0.7 + 0.2 * n)) * (1 - 0.35 * np.clip(q - 0.75, 0, 1) * 4 * 0.5); I2 = l[..., None] * c
    skin = patch(I, (t['mouth'][0] - 4, 13, t['mouth'][0] + 4, 17)).mean((0, 1)); pa = (bell(x + 0.25 * np.sin(y * 0.7), 0.55) * front * 0.7)[..., None]; return I2 * (1 - pa) + skin * 0.75 * pa, (q < 1).astype(np.uint8)


def white(rgb, m, wool):   # the same folds in the white of the shift: how light each place is spread over all of it, and the tooth of the wool kept
    g = rgb @ f32([0.114, 0.587, 0.299]); a, b = np.percentile(g[m > 0], [3, 97]); t = np.clip((g - a) / (b - a), 0, 1.15); low = cv2.GaussianBlur(t, (0, 0), 7); return np.clip((0.44 + 0.56 * low + 0.28 * (t - low))[..., None] * wool * 1.02, 0, 250)


def lifted(I, t):   # the side of her face that the painter left in shade, brought up a little: turned a quarter away, it is all one sees of it, and both her eyes must read
    y, x = grid(I.shape); w = np.clip(1.25 - np.hypot((x - t['mouth'][0]) / 15.5, (y - 30) / 20), 0, 0.25)[..., None] * 4; w = w * np.clip((cv2.GaussianBlur(I[..., 2] - I[..., 0], (0, 0), 1.2 * S) - 12) / 22, 0, 1)[..., None]
    g = I @ f32([0.114, 0.587, 0.299]); v = w[..., 0]; low = cv2.GaussianBlur(g * v, (0, 0), 3.4 * S) / np.maximum(cv2.GaussianBlur(v, (0, 0), 3.4 * S), 0.02); top = np.percentile(low[v > 0.6], 82); k = np.clip(top / np.maximum(low, 1), 1, 2.2)[..., None] ** 0.62; return f32(np.clip(I * (1 + (k - 1) * w), 0, 255))


# ================================================================ the first painting: the shawl
look = sys.argv[1] if len(sys.argv) > 1 else ''
if look: os.makedirs(look, exist_ok=True)
A, a = painting('lyra', look); t = TABLE['lyra']; A = lifted(A, t); sh = a.shape; y, x = grid(sh); W0 = sh[1] // S
shawl = poly(sh, t['shawl']) & a; head = poly(sh, t['head']) & a; arm = {k: poly(sh, p) & a & (1 - shawl) for k, p in t['arms'].items()}; body = a & (1 - shawl) & (1 - head) & (1 - arm['R']) & (1 - arm['L'])
put('headA', A, head); put('shawl', A, shawl, rim=0.8); EYES, LIPS = faces(A, head, t, 'A')
hm = poly(sh, t['hair']) & head; hm |= poly(sh, t['nape']); put('crownA', *crown(A, t, 20.6, 19)); put('headAr', np.where(hm[..., None] > 0, hair(sh, t, dict(I=A)), cv2.GaussianBlur(A, (0, 0), 4) * 0.8), head | hm)
# her bodice, whole: its line at the shoulders is under the shawl; drawn in at the band, full over the breast, gathered a little under the yoke
bod = poly(sh, t['bodice']); m0, fine = tooth(A, t['clothPatch'], sh, 5); u = (x - t['middle'] - 0.2) / 28; w = t['waist']
form = 1.12 - 0.42 * np.abs(u + 0.18) ** 1.8 + 0.1 * bell(y - w + 35, 11) * bell(np.abs(u) - 0.42, 0.3) - 0.13 * bell(y - w + 20, 6) + 0.06 * np.sin(u * 21 + 1.4 * np.sin(y / 9)) * np.clip((y - w + 23) / 20, 0, 1) - 0.2 * bell(y - w - 2.5, 1.6) - 0.22 * bell(u, 0.022) * (y > 66)
bodice = m0 * form[..., None] + fine * 0.8; plain = m0 * form[..., None] + fine * 0.35; skin = poly(sh, t['neck']) & bod; throat = f32(cv2.inpaint(A.clip(0, 255).astype(np.uint8), (skin & (1 - head)) * 255, 5, cv2.INPAINT_TELEA)); put('torsoA', np.where(skin[..., None] > 0, throat, bodice), bod)
own = body.copy(); own[:w * S] = 0; sk = own | poly(sh, t['band']); sk[:w * S] = 0; sk &= 1 - poly(sh, *t['below'][:1]); sk &= 1 - poly(sh, t['below'][1]); own &= 1 - poly(sh, t['overSkirt']); skirt = fill(A, sk & (1 - own), own & sk); put('skirtA', skirt, sk); key = cv2.dilate(poly(sh, *t['key']), np.ones((5, 5), np.uint8)) & sk; skirt = fill(skirt, key, sk & (1 - key)); put('skirtAr', skirt, sk)
FOOT = {}
for k in 'RL':   # a boot; the leg of it goes on up under the skirt
    x0, x1 = t['boots'][k]; top = t['boots']['top']; q = body.copy(); q[:, :x0 * S] = 0; q[:, x1 * S:] = 0; q[:top * S] = 0; I = A.copy(); r = np.where(q[(top + 2) * S])[0]
    for Y in range((top - 32) * S, top * S): I[Y] = A[top * S + (top * S - Y) % (13 * S)] * 0.8; q[Y, r[0]:r[-1] + 1] = 1
    put('boot' + k, I, q); FOOT[k] = (I, q)
for k in 'RL': j = t['joints'][k]; put('hand0' + k, *strip(A, arm[k], j[2], j[3], 13, 4, 6, 24))
# from behind: the shawl's point down her back, its edge ribbed; and its two ends hung over her forearms, the hands gone in under them: "her hands in its folds" (l.2351)
m1, wool = tooth(A, t['woolPatch'], sh, 1.5); m1 = m1 * 0.25 + 0.75 * A[cv2.erode(shawl, np.ones((9, 9), np.uint8)) > 0].mean(0) * 1.04; q = poly(sh, t['shawlBack']); u = (x - t['middle']) / 50; v = (y - 44) / 108; l = 0.94 * (1 - 0.28 * u ** 2 + 0.025 * np.sin((np.abs(u) * 1.25 + v) * 19) * np.clip(v * 3, 0, 1) + (0.17 * np.sin(np.arctan2(x - t['middle'], y - 12) * 12 + 0.7 + 0.5 * np.sin(y / 17)) + 0.09 * np.sin(np.arctan2(x - t['middle'] + 3, y - 4) * 25 + y / 15)) * np.clip(v * 2.4, 0, 1) - 0.48 * (v > 0) * np.clip(np.abs(u) + v - 0.9, 0, 1)); ed = cv2.distanceTransform(q, cv2.DIST_L2, 3) / S; l = np.where((ed < 3.4) & (y > 96), l * (0.8 + 0.24 * (np.sin((x - y) * 1.9) > 0)), l); put('shawlr', m1 * l[..., None] + wool * 1.3, q, rim=0.8)
def draped(c, k):   # the shawl comes with a lifted arm: as far down the sleeve as it lies when the arm hangs
    Y, X = grid(c.shape); d = -1 if k == 'R' else 1; e = 37 + 1.6 * np.sin(X * 0.7) + 0.9 * np.sin(X * 1.9 + 1) + d * (X - 13) * 0.25; l = 0.9 + 0.13 * np.sin(X * 0.62 + Y * 0.08 + d) - 0.2 * (np.abs(X - 13) / 12) ** 2 - 0.25 * bell(Y - e, 1.6); w1 = np.tile(wool, (1, 1, 1))[:c.shape[0], :c.shape[1]]
    return np.where((Y < e)[..., None], m1 * l[..., None] + w1 * 1.3, c * (1 - 0.4 * bell(np.clip(Y - e, 0, 99), 3.4))[..., None])
arms(A, arm, t, 'A', draped)
# and from the side, front to the right, column 30 the middle of her: over the shoulder and down to the knot, its folds drawn toward it; down the back they hang
Y1, X1 = grid((100 * S, 60 * S)); Y1 = Y1 + 40; X1 = X1 - 30; g = np.arctan2(Y1 - 84, X1 - 30); f = np.clip((X1 + 8) / 18, 0, 1); l = 0.9 + (0.17 * np.sin(g * 15 + 0.6 * np.sin(Y1 / 9)) + 0.07 * np.sin(g * 31 + 1)) * f + (0.1 * np.sin(X1 * 0.34 + (Y1 - 40) * 0.05 + 1) + 0.04 * np.sin(X1 * 0.8 + Y1 / 16)) * (1 - f) - 0.2 * np.clip((44 + 0.02 * X1 ** 2 - Y1) / 5, 0, 1) - 0.12 * np.clip((Y1 - 92) / 14, 0, 1); w1 = np.tile(wool, (1, 1, 1))[:100 * S, :60 * S]; put('shawlS', m1 * l[..., None] + w1 * 1.3, np.ones((100 * S, 60 * S), np.uint8), rim=1)

# ================================================================ the second: the shift and the borrowed coat
B, b = painting('lyra_coat', look); T = TABLE['lyra_coat']; B = lifted(B, T); c, l, st, _ = cv2.connectedComponentsWithStats(1 - b, connectivity=4); b = b | np.isin(l, [i for i in range(1, c) if st[i, 4] < 160 * S]).astype(np.uint8);   # (no pinholes down the edge of the opening)
sb = b.shape; Y, X = grid(sb); mid = T['middle']
mx, my, mr = T['mark']; q = ((np.hypot(X - mx, Y - my) < mr) * 255).astype(np.uint8); clean = f32(cv2.inpaint(B.clip(0, 255).astype(np.uint8), q, 7, cv2.INPAINT_TELEA)); wire = np.where(q[..., None] > 0, np.clip((B + 4) / (clean + 4), 0, 1), 1)   # (the mark under her jaw, by itself: what it takes from the skin)
if T.get('face'): dx, dy, p = T['face']; M = f32([[1, 0, dx * S], [0, 1, dy * S]]); k = cv2.GaussianBlur(cv2.warpAffine(f32(poly(sh, p) & a), M, sb[1::-1]), (0, 0), 1.1 * S)[..., None]; k = np.clip(k * 1.5 - 0.25, 0, 1); clean = clean * (1 - k) + cv2.warpAffine(A, M, sb[1::-1], flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) * k
B = clean * wire
q = poly(sb, T['head']) & (np.abs(X - mid) > 13.4) & (Y > 16) & (cv2.GaussianBlur(B @ f32([0.114, 0.587, 0.299]), (0, 0), S) > 66) & (B[..., 2] - B[..., 0] < 34); q = cv2.dilate(q.astype(np.uint8), np.ones((5, 5), np.uint8)) & b; strands = hair(sb, T, dict(I=B)); B = np.where(q[..., None] > 0, strands, B); combed = np.where(q[..., None] > 0, strands, clean)   # (no ground seen through her hair)
hb = poly(sb, T['head']) & b; HR = hair(sb, T, dict(I=B)); side = np.abs(X - mid) > 11.6; low = ends(sb, T, lambda u: 66 - 0.0 * u, 11); fore = hb & (1 - ((side & (Y > 50) & (low == 0)).astype(np.uint8))); loose = np.zeros(sb[:2], np.uint8)
for p, w0 in T['strands']:   # and a few strands that have come forward over the collar
    p = f32(p); u = np.linspace(0, 1, 60)[:, None]; c3 = (1 - u) ** 2 * p[0] + 2 * u * (1 - u) * p[1] + u ** 2 * p[2]
    for i in range(59): cv2.line(loose, tuple(int(v) for v in np.round(c3[i] * S)), tuple(int(v) for v in np.round(c3[i + 1] * S)), 1, max(1, int(round(w0 * S * (1 - 0.86 * (i / 59) ** 1.3)))))
face_ = fore; put('headB', B, fore); put('strands', HR * 1.1, loose); EB, LB = faces(B, hb, T, 'B'); q = (hb | poly(sb, T['hair'], T['fall'])) & ends(sb, T, lambda u: 74 - 0.013 * (u - mid) ** 2, 5); put('crownB', *crown(B, T, 21.4, 19)); put('headBr', hair(sb, T, dict(I=B)), q)
sl = {k: poly(sb, p) & b & (1 - hb) for k, p in T['sleeves'].items()}; warm = cv2.GaussianBlur(B[..., 2] - B[..., 0], (0, 0), 0.5 * S) > 14; hd = {}
for k, p in T['hands'].items(): q = cv2.morphologyEx((poly(sb, p) & b & warm).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); c, l, st, _ = cv2.connectedComponentsWithStats(q, connectivity=8); hd[k] = (l == 1 + st[1:, 4].argmax()).astype(np.uint8)   # (her hands lie against the coat: told from it by their colour)
coat = b & (1 - hb) & (1 - sl['R']) & (1 - sl['L']) & (1 - cv2.dilate(hd['R'] | hd['L'], np.ones((13, 13), np.uint8)))
q = poly(sb, T['behind']); coat = coat & ~((Y > T['waist']) & (Y < 209) & (q == 0)); STILL = ARMS = B.copy(); own = cv2.erode(coat, np.ones((13, 13), np.uint8)); own &= 1 - cv2.dilate(poly(sb, T['opening']), np.ones((9, 9), np.uint8)); L0 = (X < mid).astype(np.uint8); B = fill(B, q & (1 - own) & L0 & (X < 40), own & L0); B = fill(B, q & (1 - own) & (1 - L0) & (X > 88), own & (1 - L0)); coat = (coat | q).astype(np.uint8); boots = poly(sb, T['below'][0]) | poly(sb, T['below'][1]) | poly(sb, T['below'][2]); w = T['waist']; opening = poly(sb, T['opening'])
under = poly(sb, T['bodice']); tor = coat & under; nk = poly(sb, T['neck']); TB = np.where((nk & hb)[..., None] > 0, B, fill(B, under & (1 - tor) & (1 - nk), tor & (1 - opening) & (1 - cv2.dilate(nk, np.ones((31, 41), np.uint8))))); put('torsoB', TB, under); sk = coat.copy(); sk[:w * S] = 0; sk[T['foot'] * S:] = 0; sk &= 1 - boots; put('skirtB', B, sk)
# the coat drawn shut: the cloth of its right side carried over the opening, lapped, the shift showing at the neck; and her back, one cloth, a seam down it, a half-belt
whole = coat | under; whole[T['hem'] * S:] = 0; whole = cv2.morphologyEx(whole, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)); c, l, st, _ = cv2.connectedComponentsWithStats(whole, connectivity=4); whole = (l == 1 + st[1:, 4].argmax()).astype(np.uint8); whole = np.minimum(np.maximum.accumulate(whole, 1), np.maximum.accumulate(whole[:, ::-1], 1)[:, ::-1]) & (1 - boots); x0 = min(p[0] for p in T['opening']); SH = np.where((under & (1 - tor))[..., None] > 0, TB, B)
sub = cv2.remap(B, f32(np.where(X > x0, x0 - 30.4 + (X - x0) * 0.8, X) * S), f32(np.where(Y < 104, 208 - Y, Y) * S), cv2.INTER_LINEAR); k = np.maximum(cv2.GaussianBlur(f32(opening), (0, 0), 3), opening)[..., None]; SH = SH * (1 - k) + sub * k; e = X - np.interp(Y, *zip(*T['lap'])); SH *= (1 - 0.42 * bell(np.clip(e, 0, 9), 2.2) * (e >= 0) + 0.1 * bell(e + 1.2, 1))[..., None]
vee = poly(sb, T['vee']); wl = patch(B, T['shiftPatch']).mean((0, 1)); SF = np.where((vee & (1 - nk))[..., None] > 0, wl * 0.86, SH); SF = np.where((vee & nk)[..., None] > 0, B, SF) * (1 - 0.5 * f32(cv2.dilate(vee, np.ones((7, 7), np.uint8)) & (1 - vee)))[..., None]
hem = sk.copy(); hem[:(T['hem'] - 7) * S] = 0; low = whole.copy(); low[:w * S] = 0; up = whole & under; put('torsoS', SF, up); lay = lambda I: np.where((hem & (1 - whole))[..., None] > 0, B, I); put('skirtS', lay(SF), low | hem)
fx = np.where((X > mid - 24.4) & (X < mid + 22), mid - 23.4 - (X - mid + 24.4) * 0.44, X); pl = (Y > 64) & (Y < 104) & (np.abs(X - mid) < 45 - np.clip(74 - Y, 0, 10) * 1.4); fy = Y; BK = cv2.remap(SH, f32(fx * S), f32(fy * S), cv2.INTER_LINEAR); c0, nap = tooth(B, T['backPatch'], sb, 3); pl = (Y >= 64) & (Y < T['hem'] + 6); k = cv2.GaussianBlur(f32(pl), (0, 0), 2 * S)[..., None]; BK = BK * (1 - k) + (c0 * (1.02 + 0.09 * np.sin(X * 0.3 + 0.7 * np.sin(Y / 23)) + 0.05 * np.sin(X * 0.62 + Y / 31 + 2))[..., None] * (1 - 0.16 * np.clip((Y - 190) / 80, 0, 1) + 0.05 * np.sin(Y / 19 + X / 11) * (Y > 140))[..., None] + nap * 1.1) * k; BK = np.where(((Y < 67.4) & (np.abs(X - mid) < 26.4 - 0.5 * np.clip(62 - Y, 0, 12)))[..., None], c0 * (1 - 0.35 * (np.abs(Y - 66.4) < 1))[..., None], BK)
sm = np.abs(X - mid); by, bw = T['belt']; l = np.clip(1.06 - 0.3 * ((X - mid + 8.4) / 50) ** 2, 0.5, 1.1) * (1 - 0.4 * bell(sm, 0.9) - 0.16 * bell(sm - 5, 3.4) * (Y > 150)) * np.where((np.abs(Y - by) < 4.6) & (sm < bw), 1.22, 1) * (1 - 0.45 * ((np.abs(Y - by - 5) < 0.8) & (sm < bw))); BK = BK * l[..., None]
for q in (-15, 15): cv2.circle(BK, (int((mid + q) * S), int(by * S)), 5, (38, 92, 116), -1, cv2.LINE_AA)
put('torsoBr', BK, up); put('skirtBr', lay(BK), low | hem); arms(ARMS, {k: sl[k] & (1 - hd[k]) for k in 'RL'}, T, 'B')
for k in 'RL': j = T['joints'][k]; put('hand1' + k, *strip(ARMS, hd[k], j[2], j[3], 15, 4, 6, 24))

# ================================================================ the shift. "A shift of white wool, new"; "sandals of pale leather"; "around her neck a gorget of thin gold" (Book One, l.2942, 2944)
SHIFT = {}
if os.path.exists(os.path.join(HERE, 'src', 'lyra_shift.png')):
    n = SHIFT = {**t, **{k: v for k, v in TABLE['lyra_shift'].items() if v is not None}}; C, c = painting('lyra_shift', look); sc = c.shape; hc = poly(sc, n['head']) & c; am = {k: poly(sc, p) & c for k, p in n['arms'].items()}; bd = c & (1 - am['R']) & (1 - am['L']); up = poly(sc, n['bodice']); own = bd & (1 - hc) & up
    put('headW', C, hc); faces(C, hc, n, 'W'); put('torsoW', fill(C, up & (1 - own) & (1 - hc), own), up); q = own.copy(); pl = poly(sc, n['neck']); own &= 1 - cv2.dilate(pl, np.ones((9, 9), np.uint8)); put('torsoWr', fill(C, up & (1 - own), own), up); sk = bd.copy(); sk[:n['waist'] * S] = 0; sk &= 1 - poly(sc, n['below'][0]); sk &= 1 - poly(sc, n['below'][1]); put('skirtW', C, sk); arms(C, am, n, 'W')
    for k in 'RL':
        x0, x1 = n['boots'][k]; top = n['boots']['top']; q = bd.copy(); q[:, :x0 * S] = 0; q[:, x1 * S:] = 0; q[:top * S] = 0; I = C.copy(); r = np.where(q[(top + 2) * S])[0]
        for i in range((top - 32) * S, top * S): I[i] = C[top * S + (top * S - i) % (13 * S)] * 0.9; q[i, r[0]:r[-1] + 1] = 1
        put('sandal' + k, I, q)
else:   # until it is painted: the first painting's folds in the white of the second one's shift, and the second one's head, before the wire
    # one length of wool from the neck to the hem, "seams turned so they would not chafe" (l.2942): no belt and no waist; its folds begin at the breast and run down through where the two pieces meet
    lum = lambda z: z @ f32([0.114, 0.587, 0.299]); wool = f32([207, 204, 200]); mw = t['middle']; dim = lambda l: np.clip(l, 0.2, 1.06)[..., None] * wool; nap = lum(fine) * 0.35 / 200
    yy = np.where(y > 214, 214 - (y - 214) * 0.62, y); wy = np.interp(yy, [121, 214, 292], [24, 46, 53]) / np.interp(y, [121, 214, 292], [24, 46, 53]); clean2 = cv2.remap(skirt, f32((mw + (x - mw) * wy) * S), f32(yy * S), cv2.INTER_LINEAR)   # (no mud on it: "new")
    v = (x - mw) / np.interp(y, [50, 121, 292], [27, 32, 53]); deep = np.clip((y - 66) / 60, 0.12, 1); hang = 0.88 + deep * (0.075 * np.sin(v * 8.5 + 0.6 + 0.5 * np.sin(y / 37)) + 0.06 * np.sin(v * 15 + 2 + 0.7 * np.sin(y / 29)) + 0.03 * np.sin(v * 29 + y / 43)) - 0.2 * np.abs(v) ** 3 + 0.05 * bell(y - 84, 13) * bell(np.abs(v) - 0.42, 0.3) - 0.05 * bell(y - 104, 9) + nap
    own = body.copy(); own[:t['waist'] * S] = 0; sk = own | poly(sh, [(31, 121), (94.6, 121), (98.6, 134), (102, 150), (23.6, 150), (27, 134)]); sk[:t['waist'] * S] = 0; sk &= 1 - poly(sh, t['below'][0]); sk &= 1 - poly(sh, t['below'][1]); g = lum(clean2); a0, b0 = np.percentile(g[sk > 0], [3, 97]); g = np.clip((g - a0) / (b0 - a0), 0, 1.15); low = cv2.GaussianBlur(g, (0, 0), 7); u = np.clip((y - 146) / 66, 0, 1); u = u * u * (3 - 2 * u); hang = hang * (1 - u) + (0.5 + 0.46 * low + 0.24 * (g - low)) * u
    bodW = (bod | poly(sh, [(33.8, 78), (92.4, 78), (93.6, 104), (94.8, 128), (30.8, 128), (32.2, 104)])).astype(np.uint8); put('torsoWr', dim(hang * (1 - 0.3 * (np.abs(y - 57 - 0.02 * (x - mw) ** 2) < 0.7))), bodW); put('torsoW', np.where(skin[..., None] > 0, throat, dim(hang)) * (1 - 0.45 * (cv2.dilate(skin, np.ones((7, 7), np.uint8)) & (1 - skin)))[..., None], bodW); put('skirtW', dim(hang), sk)
    HB = combed; put('headW', HB, face_)
    faces(HB, hb, T, 'W'); cu = t['cuff']; am = {}
    for k in 'RL':
        # her sleeves, long and straight, to the wrist [PROPOSED: the book has only the wool]; narrow, a little creased at the elbow
        j = t['joints'][k]; d = -1 if k == 'R' else 1; cr = lambda Y, X, h, e: 0.9 - 0.2 * np.minimum(np.abs(X) / h, 1) ** 2.4 + 0.05 * np.sin(X * 0.55 + Y * 0.07 + d) + 0.07 * bell(Y - e, 9) * np.sin((Y + d * X * 0.7) * 0.75) + 0.02 * np.sin(Y * 1.9 + X * 1.3)
        c, q = sleeve(A, arm[k], dict(t, sleeve=(13, (9.6, 9.8, 9.2, 8.6))), j); Y1, X1 = grid(q.shape); put('armU' + k + 'W', dim(cr(Y1, X1 - 13, 9.8, 69)), q)
        c, q = strip(A, arm[k], j[1], j[2], 16, 9, 3, ARM); Y1, X1 = grid(q.shape); h = np.interp(Y1, [0, 9, 60], [8.6, 8.6, 6.9]); cf = ((np.abs(X1 - 16) < h) & (Y1 < 60.5 + 0.02 * (X1 - 16) ** 2) & ((np.hypot(X1 - 16, Y1 - 9) < 8.7) | (Y1 > 9))).astype(np.uint8); q = np.where(Y1 < 60, cf, q & (np.abs(X1 - 16) < 6.6)).astype(np.uint8); put('armF' + k + 'W', np.where(cf[..., None] > 0, dim(cr(Y1, X1 - 16, h, 9) - 0.3 * (np.abs(Y1 - 58.4) < 0.7)), c * (1 - 0.3 * bell(np.clip(Y1 - 60, 0, 9), 2.4))[..., None]), q)
        I, q = FOOT[k]; l = np.clip((lum(cv2.GaussianBlur(I, (0, 0), 1.4)) - 14) / 70, 0, 1)[..., None]; sn = patch(A, t['skinPatch'][k]).mean((0, 1)); m2 = 50 if k == 'R' else 80; d = -1 if k == 'R' else 1; q = q.copy(); q[:308 * S] &= (np.abs(x[:308 * S] - m2) < 5.8).astype(np.uint8); st = (np.abs(y - 316 - np.abs(x - m2 - d * 3) * 0.35) < 1.3) | (np.abs(y - 326 - np.abs(x - m2 - d * 3) * 0.35) < 2) | (y > 335.4); put('sandal' + k, np.where(st[..., None], f32([120, 160, 188]) * (0.55 + 0.5 * l), sn * (0.55 + 0.55 * l)), q)

for d, tt in (('A', t), ('B', T), ('W', SHIFT or T)):   # and every one of those faces from the side
    for name, J in SEEN[d].items(): put('hs_' + (name or 'up') + d, profile(J, tt, dict(I=SEEN[d]['']), d != 'A')[:(70 if d == 'A' else 82) * S, 10 * S:64 * S], np.ones(((70 if d == 'A' else 82) * S, 54 * S), np.uint8), rim=1)

# "buckled around her neck a gorget of thin gold, not the collar, only the gorget" (l.2944): a plate a finger wide, lying where the neck meets the wool, worn, and dull but for one light on it
if not SHIFT: gx = x - t['middle']; gy = 59.4 - 0.045 * gx ** 2; th = 3.1 - 0.012 * gx ** 2; q = (np.abs(y - gy) < th) & (np.abs(gx) < 11.6); e = (y - gy) / th; l = 0.74 + 0.3 * bell(e + 0.35, 0.4) + 0.5 * bell(gx + 4.5, 2.6) * bell(e + 0.3, 0.5) - 0.34 * (np.abs(e) > 0.72) - 0.2 * (np.abs(gx) / 11.6) ** 2 + 0.05 * np.sin(gx * 2.3 + y); put('gorget', f32([58, 122, 158]) * l[..., None], q.astype(np.uint8), rim=0.9)

# ================================================================ hands she was not painted with, in her own skin and rag: closed; and with a finger or two held out
def fist(k, fingers):
    y, x = grid((40 * S, 26 * S)); y = y - 4; x = x - 13; d = -1 if k == 'R' else 1; m = np.zeros(y.shape, np.uint8); l = np.zeros(y.shape, np.float32)
    def blob(cx, cy, rx, ry, s=1.0): q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; v = s * (0.5 + 0.42 * np.sqrt(np.clip(1 - q, 0, 1)) + 0.1 * (x - cx) / rx - 0.12 * (y - cy) / ry); l[q < 1] = v[q < 1]; m[q < 1] = 1
    def bar(x0, y0, x1, y1, r): dx, dy = x1 - x0, y1 - y0; u = np.clip(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); q = np.hypot(x - x0 - dx * u, y - y0 - dy * u) / (r * (1 - 0.18 * u)); v = 0.52 + 0.44 * np.sqrt(np.clip(1 - q * q, 0, 1)); l[q < 1] = v[q < 1]; m[q < 1] = 1
    bar(0, -4, 0, 5, 5.2); blob(0, 9, 7.2, 7.4)
    for i in range(fingers): bar(-d * (3.8 - 5.0 * i), 12, -d * (3.6 - 4.6 * i), 25 - 1.4 * i, 2.1)
    for i in range(4): blob(d * (-5 + 3.4 * i), 14 - 0.35 * abs(i - 1) - (0 if i >= fingers else 0.6), 2.1, 3.4, 1.0 if i >= fingers else 0.8)
    bar(-d * 6, 6, -d * 1.6, 11.5, 2.3); sn = (np.percentile(patch(A, t['handPatch'][k]).reshape(-1, 3), 70, axis=0) + np.percentile(patch(A, t['skinPatch'][k]).reshape(-1, 3), 50, axis=0)) / 2; I = np.clip(l, 0.2, 1.05)[..., None] * sn * 1.06
    if k == 'R': r = (np.abs(y - 7 + 0.12 * x) < 4.8) & (m > 0); v = 0.62 + 0.3 * np.sqrt(np.clip(1 - (x / 8) ** 2, 0, 1)) - 0.2 * (np.abs(np.mod(y + 0.2 * x, 3.1)) < 0.6); I = np.where(r[..., None], v[..., None] * np.percentile(patch(A, t['ragPatch']).reshape(-1, 3), 75, axis=0) * 1.12, I)
    return I, m
for k in 'RL':
    for n, f in ((2, 0), (3, 2 if k == 'R' else 1)): put('hand%d%s' % (n, k), *fist(k, f), rim=0.8)
# her slate, wiped and written on; the chalk; the stool of the Rite, in two pieces. None of these is in a painting [PROPOSED]
rng = np.random.RandomState(229)
def slate(words):   # a school slate in a wooden frame, as long as her forearm. "Then she wrote four words and turned it around" (l.3962)
    w, h = 52, 38; y, x = grid((h * S, w * S)); n = cv2.GaussianBlur(f32(rng.normal(0, 1, (h * S, w * S))), (0, 0), 3) * 9; I = f32([58, 80, 104]) * (1 + 0.1 * np.sin((y + 0.2 * x) * 2.4))[..., None]; q = (x > 4) & (x < w - 4) & (y > 4) & (y < h - 4); I = np.where(q[..., None], f32([50, 46, 44]) + (n * 1.4 + 6 * bell(x - y - 6, 9) + (0 if words else 4 * np.sin(x / 3 + y)))[..., None], I); I = np.where((q & ~((x > 5.2) & (y > 5.4)))[..., None], I * 0.5, I)
    for py, x0, x1 in ((12, 9, 23), (12, 27, 42), (20, 9, 18), (20, 22, 39)) if words else []: px = np.arange(x0 * S, x1 * S); r = rng.rand(9) * 6; cv2.polylines(I, [np.stack([px, (py + 1.5 * np.sin(px / S * 2.3 + r[0]) + np.sin(px / S * 3.7 + r[1])) * S], 1).astype(np.int32)], False, (196, 204, 206), 3, cv2.LINE_AA)
    return I, np.ones((h * S, w * S), np.uint8)
put('slate0', *slate(False), rim=0.7); put('slate1', *slate(True), rim=0.7); put('chalk', np.full((9 * S, 3 * S, 3), 214.0, np.float32), np.ones((9 * S, 3 * S), np.uint8), rim=0.85)
def wood(h, w, k=1.0): y, x = grid((h * S, w * S)); return f32([60, 88, 122]) * (k * (0.92 + 0.12 * np.sin(y * 1.9 + np.sin(x / 9) * 2) + 0.05 * np.sin(y * 5.3)))[..., None]
I = wood(6, 60); I[:S] *= 1.25; I[-S * 2:] *= 0.62; put('stoolS', I, np.ones((6 * S, 60 * S), np.uint8), rim=0.8); q = poly((92 * S, 60 * S), [(4.6, 0), (9.4, 0), (5, 92), (1, 92)], [(50.6, 0), (55.4, 0), (59, 92), (55, 92)], [(5, 54), (55, 54), (55, 57), (5, 57)]); put('stoolL', wood(92, 60, 0.86), q, rim=0.8)

# ================================================================ written down
C = os.path.join(HERE, 'cut'); cv2.imwrite(os.path.join(C, 'lyra.png'), small(A, a, S * 2, 0.72, sides=False)); cv2.imwrite(os.path.join(C, 'lyra_coat.png'), small(STILL, b, S * 2, 0.72, sides=False))
order = sorted(PARTS, key=lambda n: (-PARTS[n][0].shape[0], n)); WW = 512; px = py = row = 0; at = {}
for n in order:
    h, w = PARTS[n][0].shape[:2]
    if px + w + 1 > WW: px = 0; py += row + 1; row = 0
    at[n] = (px, py); px += w + 1; row = max(row, h)
sheet = np.zeros((py + row, WW, 4), np.uint8); tab = {}
for n in order: im, X0, Y0 = PARTS[n]; h, w = im.shape[:2]; X1, Y1 = at[n]; sheet[Y1:Y1 + h, X1:X1 + w] = im; tab[n] = [X1, Y1, w, h, X0, Y0]
# (the game keeps it in 255 colours: chosen here, so that her face, her hands and the gold at her neck have their share of them)
px = sheet[sheet[..., 3] > 0][:, :3]; fine = np.concatenate([PARTS[n][0][PARTS[n][0][..., 3] > 0][:, :3] for n in PARTS if re.match(r'f_|head[ABW]$|hand|armF|gorget', n)]); pick = lambda q, n: q[np.linspace(0, len(q) - 1, n).astype(int)]
cv2.setRNGSeed(229); _, _, pal = cv2.kmeans(f32(np.concatenate([pick(px, 24000), pick(fine, 24000)])), 250, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5), 1, cv2.KMEANS_PP_CENTERS); pal = np.round(pal).astype(np.uint8); p32 = f32(px)
near = np.concatenate([((p32[i:i + 4096, None] - f32(pal)[None]) ** 2).sum(2).argmin(1) for i in range(0, len(p32), 4096)]); sheet[sheet[..., 3] > 0] = np.concatenate([pal[near], np.full((len(near), 1), 255, np.uint8)], 1)
cv2.imwrite(os.path.join(C, 'lyra-parts.png'), sheet); print('pieces', len(tab), 'on', sheet.shape[1], 'x', sheet.shape[0])
J = os.path.join(HERE, '..', '..', '..', 'js', 'figs229b.js'); s = open(J).read(); mids = dict(A=t['middle'], B=mid, W=SHIFT.get('middle', mid), dressW=SHIFT.get('middle', t['middle']))
q = '  const MID = ' + json.dumps(mids).replace('"', '') + ';   // the middle of each painted head, and of the white dress\n  const PARTS = {' + ', '.join('%s: %s' % (n, json.dumps(tab[n], separators=(',', ':'))) for n in sorted(tab)) + '};'
s, done = re.subn(r"(  // PARTS \([^\n]*\n).*?\n(  // PARTS end)", lambda m: m.group(1) + q + '\n' + m.group(2), s, flags=re.S); assert done == 1; open(J, 'w').write(s)
# her face for talk, 96 square like the others and on their dark ground: her eyes 11.3 apart, 18 down; and where her features are, for js/portraits.js
def talk(I, m, E, Lp, name, key):
    k = 11.3 / (E[1][0] - E[0][0]); ox = 45.2 - k * (E[0][0] + E[1][0]) / 2; oy = 18 - k * (E[0][1] + E[1][1]) / 2; q = 4; M4 = f32([[k / S, 0, ox], [0, k / S, oy]]) * q; g = cv2.GaussianBlur(f32(cv2.erode(m, np.ones((3, 3), np.uint8))), (0, 0), 1.2)[..., None]
    f4 = cv2.warpAffine(np.dstack([I * g, g]), M4, (96 * q, 96 * q), flags=cv2.INTER_LINEAR); f4 = cv2.resize(f4, (96, 96), interpolation=cv2.INTER_AREA); im = f4[..., :3] * 1.04 + f32([18, 20, 28]) * (1 - f4[..., 3:]); im = np.clip(im + 0.5 * (im - cv2.GaussianBlur(im, (0, 0), 0.8)), 0, 255); cv2.imwrite(os.path.join(HERE, '..', '..', '..', 'img', name), im, [cv2.IMWRITE_JPEG_QUALITY, 92])
    r5 = lambda v: float(round(v * 4) / 4); row = [r5(k * E[0][0] + ox), 18, r5(k * E[1][0] + ox), 18, r5(k * Lp[0] + ox), r5(k * Lp[1] + oy), 7]; J = os.path.join(HERE, '..', '..', '..', 'js', 'portraits.js'); s = open(J).read(); s, done = re.subn(r'( ' + key + r': )\[[\d., ]+\]', lambda m: m.group(1) + '[' + ', '.join('%g' % v for v in row) + ']', s); assert done == 1; open(J, 'w').write(s); print('face for talk', key, row)
talk(A, a, EYES, LIPS, 'p_lyra.jpg', 'lyra')
loose3 = cv2.GaussianBlur(f32(loose), (0, 0), 0.4 * S)[..., None]; talk(f32(STILL) if not T.get('face') else f32(B) * (1 - loose3) + HR * 1.1 * loose3, b, EB, LB, 'p_lyra_coat.jpg', 'lyra_coat')   # (from the ship on: her hair down, and the coat)
# and her face at the size of the six a traveller chooses from (128 square, the eyes 48 down, the chin 84): she is played in js/prologue17.js
k = 36 / (t['chin'] - (EYES[0][1] + EYES[1][1]) / 2); M = f32([[k / S, 0, 64 - k * t['middle']], [0, k / S, 48 - k * (EYES[0][1] + EYES[1][1]) / 2]]) * 4; g = cv2.GaussianBlur(f32(cv2.erode(a, np.ones((3, 3), np.uint8))), (0, 0), 1.2)[..., None]; f4 = cv2.warpAffine(np.dstack([A * g, g]), M, (512, 512), flags=cv2.INTER_LINEAR); f4 = cv2.resize(f4, (128, 128), interpolation=cv2.INTER_AREA); yy, xx = np.mgrid[0:128, 0:128]; im = f4[..., :3] * (1.02 - 0.5 * np.clip((yy - 84) / 60, 0, 1))[..., None] + f32([16, 17, 20]) * (1 - f4[..., 3:]); im = np.clip(im + 0.5 * (im - cv2.GaussianBlur(im, (0, 0), 0.9)), 0, 255); cv2.imwrite(os.path.join(HERE, '..', '..', '..', 'img', 'face_7.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 92])
if look: b2 = cv2.resize(sheet, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST); cv2.imwrite(os.path.join(look, 'pieces.png'), np.where(b2[..., 3:] > 0, b2[..., :3], np.full_like(b2[..., :3], 120)))
