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
table of them, between the two PARTS lines of js/figs229b.js; and her face for talk, img/p_lyra.jpg, with its row in js/portraits.js. With a folder: pictures to look at (the cut over a flat ground; the pieces).
"""
import hashlib, json, os, re, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); S = 3; H = 340
f32 = lambda a: np.asarray(a, np.float32)

# ================================================================ TABLE: every place in the paintings
TABLE = {
  'lyra': dict(
    of='b8750d1d', middle=65.6,                      # of: the painting this outline was drawn on (its sha1); middle: the line down the middle of her
    head=[(43, 0), (88, 0), (88, 37), (77.4, 37), (76.6, 44), (77, 48), (81, 52), (80, 57), (75, 62), (69, 66), (62, 65.4), (56, 60), (52, 56.4), (52, 51), (55, 45), (54.6, 37), (43, 37)],
    hair=[(43, 0), (88, 0), (88, 37), (80, 42), (52, 42), (43, 37)], bun=(65.6, 33, 9.5, 8), hairPatch=(56, 2, 78, 8),
    eyes=((59.4, 24.4), (73, 24.2)), mouth=(65.4, 39), chin=47,
    neck=[(52, 46), (81, 46), (81, 54), (76, 61.4), (68, 66), (62, 65), (55, 60)],
    shawl=[(55, 45), (51, 46), (45, 48), (38, 55), (30, 59), (24, 67), (20, 76), (17, 86), (14, 92), (15, 98), (19, 99), (20, 93), (30, 92), (40, 89.6), (50, 88.4), (57, 87.2), (54.4, 97), (53.6, 112), (54, 126), (55.6, 131), (60, 136), (62, 134), (62.4, 127), (65, 122), (65, 108), (64, 97), (66, 89), (69, 96), (71, 105), (71, 118), (74, 125.6), (76, 121), (76.6, 110), (79, 100), (77, 91), (75, 86.6), (84, 88), (94, 92.4), (104, 94), (112, 98), (116, 104), (118, 101), (116, 92), (115, 80), (109, 69), (103, 60.6), (95, 55), (87, 47), (77, 44.6), (77, 48), (81, 52), (79.6, 57), (74, 65), (68.4, 76), (62, 76), (59, 71), (54, 63), (52, 56), (52, 50), (55, 47)],
    shawlBack=[(55, 44), (47, 47), (38, 55), (30, 59), (24, 67), (20, 76), (17, 86), (14, 92), (15, 98), (26, 105), (40, 122), (54, 140), (66, 152), (78, 140), (92, 122), (106, 106), (117, 102), (116, 92), (115, 80), (109, 69), (103, 60.6), (95, 55), (86, 47), (77, 44)],
    folds=[[(40, 86), (58.6, 84), (60.6, 100), (60, 120), (61.6, 134), (58, 143), (53, 151), (49, 146), (46.6, 134), (43, 124), (39.6, 112), (38, 98)], [(73, 84), (92, 86), (94, 98), (92.4, 111), (88.6, 122), (85.4, 131), (82, 142), (77, 146.6), (73, 138), (70.6, 128), (71.6, 112), (71, 98)]],   # her hands gone into the shawl: its two ends, over the forearms
    
    woolPatch=(27, 77, 55, 88), clothPatch=(39, 92, 53, 116),
    bodice=[(56, 50), (50, 56), (42, 60), (37.4, 66), (36.6, 76), (37.4, 92), (38.6, 108), (41, 121), (39, 128), (94, 128), (91.4, 121), (93.6, 108), (94.6, 92), (95.4, 76), (94.6, 66), (90, 60), (82, 56), (76, 50)],
    waist=119, band=[(41, 119), (91, 119), (98, 138), (34, 138)], overSkirt=[(51, 118), (80, 118), (78, 134), (70, 140), (56, 139)],   # (what lies over the front of the skirt: the ends of the shawl and their shadow)
    below=[[(0, 292.6), (132, 292.6), (132, 340), (0, 340)], [(60.4, 286.4), (71, 286.4), (71, 293), (60.4, 293)]],                       # (what is not skirt any more)
    boots=dict(top=294, R=(36, 66), L=(66, 100)),
    arms={'R': [(0, 86), (36.4, 86), (36.4, 118), (28, 132), (25, 146), (17, 170), (17, 204), (0, 204)], 'L': [(95.6, 86), (132, 86), (132, 204), (117, 204), (112, 150), (98, 122)]},
    joints={'R': ((38, 68), (20.4, 122), (9.4, 177), (9.8, 201)), 'L': ((93, 68), (111.4, 124), (122.4, 180), (123.4, 204))},              # shoulder, elbow, wrist, and which way the hand goes on
    shown=(0.52, 0.99), sleeve=(13, (11.4, 11.6, 11, 10.2)), cuff=21, skinPatch={'R': (7, 150, 14, 166), 'L': (119, 152, 124, 166)}, ragPatch=(4, 178, 13, 186)),
  'lyra_coat': dict(
    of='394ab92e', middle=86.4,
    head=[(60, 0), (116, 0), (116, 46), (112, 54), (106.4, 66.6), (100, 66.4), (97.6, 58), (96, 60), (90, 65), (85.6, 66), (80, 61), (75, 56), (74.6, 66), (66, 66), (61, 55)],
    hair=[(70, 8), (66.4, 17), (63.4, 27), (61.6, 38), (61, 54), (66, 66), (75, 76), (86, 79), (98, 76), (107, 66), (112, 52), (111.4, 40), (109, 29), (105.6, 19), (102, 9)], hairPatch=(77, 2, 98, 8),
    eyes=((79.4, 24.6), (92.6, 24)), mouth=(86.4, 38), chin=47.4, mark=(93, 51.4, 3.2), strands=(([(70, 40), (74, 62), (70.4, 82)], 6.4), ([(67, 46), (66.4, 62), (68.6, 74)], 5), ([(101.6, 42), (99.4, 60), (102.4, 77)], 5.4), ([(106, 46), (107.6, 66), (104.4, 87)], 6)),                                                     # mark: where the wire was, "under her jaw"
    neck=[(75, 50), (97, 50), (97, 58), (88, 67), (85, 66), (76, 58)],
    sleeves={'R': [(0, 60), (52, 60), (46.4, 76), (43, 92), (43, 112), (41.6, 132), (40.4, 153), (31, 172), (0, 192)], 'L': [(171, 60), (120, 60), (127, 76), (130, 92), (131, 112), (132.4, 132), (133.4, 153), (143, 176), (171, 196)]},
    hands={'R': [(0, 164), (9, 163.4), (14, 166.4), (19.8, 170), (21, 190), (0, 190)], 'L': [(150.6, 171), (157.6, 164), (164, 162.6), (171, 163), (171, 192), (150, 192)]},
    bodice=[(76, 52), (66, 55), (54, 61), (46, 68), (43.4, 80), (43, 92), (43, 112), (41.6, 128), (131.6, 128), (131, 112), (130, 92), (128, 80), (125, 68), (116, 60), (106, 55), (96, 52)],
    waist=119, foot=298, hem=279,                                                                                                            # hem: where the coat ends and the shift goes on
    opening=[(74, 60), (105, 60), (104.4, 100), (104, 160), (101, 276), (76.4, 276), (73, 180), (74.4, 130), (76, 100)],                      # the front of the shift between its two sides
    below=[[(56, 289), (76, 289.6), (76, 340), (50, 340), (50, 300)], [(93, 289.6), (112, 293), (126, 340), (90, 340), (92, 297)], [(76, 297), (94, 297), (94, 340), (76, 340)]],
    lap=((60, 82), (105, 80), (200, 79), (280, 81)), vee=[(76, 50), (97, 50), (96, 60), (88, 78), (84, 74), (77, 62)], shiftPatch=(78, 200, 90, 226), belt=(127, 19),
    joints={'R': ((49, 76), (30, 121), (14.6, 163), (9.2, 187)), 'L': ((124, 76), (141.4, 121), (156, 166), (162.4, 190))}, shown=(0.3, 1.1), sleeve=(16, (13, 14, 13, 12))),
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
    half, w = t['sleeve']; c, q = strip(I, m, j[0], j[1], half, 12, 9, ARM, t['shown']); Y, X = grid(q.shape); W = np.interp(Y, [0, 12, 40, 78], w); full = (np.abs(X - half) < W).astype(np.uint8); r = max(half - 1.4, 11.6); full &= ((np.hypot(X - half, Y - 12) < r) | (Y > 12)).astype(np.uint8); q = cv2.erode(q, np.ones((7, 7), np.uint8)); return fill(c, full & (1 - q), full & q), full


def arms(I, m, t, d, cuff=None):   # both arms: the sleeve, the forearm. m: each arm's own part of the painting
    for k in 'RL':
        j = t['joints'][k]; put('armU%s%s' % (k, d), *sleeve(I, m[k], t, j)); c, q = strip(I, m[k], j[1], j[2], 17 if d == 'B' else 16, 9, 4 if d == 'B' else 3, ARM); q = cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); put('armF%s%s' % (k, d), c, q)


def find(I, at, dx, dy):   # the darkest small spot near a place: an eye, or the line of the mouth
    g = cv2.GaussianBlur(I @ f32([0.114, 0.587, 0.299]), (0, 0), 1.4 * S); x, y = int(at[0] * S), int(at[1] * S); q = g[y - dy * S:y + dy * S + 1, x - dx * S:x + dx * S + 1]; Y, X = np.unravel_index((q + 4 * np.hypot(*np.mgrid[-dy * S:dy * S + 1, -dx * S:dx * S + 1]) / S).argmin(), q.shape); return (x - dx * S + X) / S, (y - dy * S + Y) / S


def faces(I, m, t, d):
    """her face as it is when she sings, hums, is in pain, and looks down: the painted one, with the jaw let down, the mouth open, the lids shut"""
    E = [find(I, e, 3, 3) for e in t['eyes']]; X0, Y0 = t['mouth'][0], find(I, t['mouth'], 1, 4)[1]; chin = t['chin'] + (Y0 - t['mouth'][1]); y, x = grid(m.shape); print(d, 'eyes', np.round(E, 1).tolist(), 'mouth', round(X0, 1), round(Y0, 1))
    skin = cv2.GaussianBlur(I, (0, 0), 2)[int((Y0 + 5) * S), int(X0 * S)]; lips = cv2.GaussianBlur(I, (0, 0), 1.2)[int((Y0 + 1.4) * S), int(X0 * S)] * 0.86; dark = skin * f32([0.17, 0.19, 0.4]); r = poly(m.shape, [(X0 - 13.4, E[0][1] - 5), (X0 + 13.4, E[0][1] - 5), (X0 + 11.6, chin - 3), (X0 + 10, chin + 7), (X0 - 10, chin + 7), (X0 - 11.6, chin - 3)]) & m
    for name, jaw, shut, om in (('sing', 3.0, 0.12, (2.35, 3.0)), ('hum', 0.6, 0.85, (2.3, 0.7)), ('pain', 1.2, 1, (3.0, 1.2)), ('down', 0, 0.6, None), ('whistle', 0.5, 0.3, (1.15, 0.95))):
        J = I.copy()
        if jaw: w = np.sqrt(np.clip(1 - ((x - X0) / 15) ** 2, 0, 1)); ny = np.where((y > Y0) & (y < chin + 7), y - jaw * w * np.where(y < chin, 1, np.clip(1 - (y - chin) / 7, 0, 1)), y); J = cv2.remap(J, f32(x * S), f32(ny * S), cv2.INTER_LINEAR)
        if om:   # not a hole: an opening with soft edges, the dark of it warm, taller than it is wide when she sings, the upper lip lifted off a line of teeth
            hw, hh = om; cy = Y0 + hh * 0.72; q = np.sqrt((np.abs(x - X0) / hw) ** 2.2 + (np.abs(y - cy) / hh) ** 2.2); rim = (bell(q - 1.32, 0.34) * 0.5)[..., None]; J = J * (1 - rim) + lips * rim; a = np.clip((1.1 - q) / 0.35, 0, 1)[..., None]; deep = dark * (1 + 0.5 * np.clip((y - cy) / hh, 0, 1))[..., None]; J = J * (1 - a) + deep * a
            if name == 'sing': te = (np.clip(1 - np.abs(x - X0) / (hw * 0.8), 0, 1) ** 0.4 * bell(y - cy + hh * 0.62, 0.55) * a[..., 0] * 0.95)[..., None]; J = J * (1 - te) + skin * f32([1.5, 1.32, 1.16]) * te
            if name == 'whistle': pu = (bell(np.abs(x - X0) - 3.1, 0.7) * bell(y - Y0, 2.0) * 0.24)[..., None]; J = J * (1 - pu)
        for ex, ey in E if shut else []: a = (np.clip((1.25 - ((x - ex) / 5) ** 2 - ((y - ey) / 2.7) ** 2) / 0.45, 0, 1) * shut)[..., None]; lid = (I[int((ey - 5.6) * S), int(ex * S)] + I[int((ey + 5) * S), int(ex * S)]) / 2; J = J * (1 - a) + lid * (0.9 - 0.12 * (y - ey) / 2.7)[..., None] * a; J = J * (1 - 0.72 * (bell(y - ey - 1.5 + 0.05 * (x - ex) ** 2, 0.62) * (np.abs(x - ex) < 4.4) * shut))[..., None]
        put('f_' + name + d, J, r, rim=1)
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


def crown(I, t, a, b):
    """the top of her head, seen from above: the parting from the brow back, the hair drawn down to either side of it. a, b: half its width and its length"""
    h, w = int(2 * b + 2) * S, int(2 * a + 2) * S; y, x = grid((h, w)); x = x - a - 1; y = y - b - 1; c = patch(I, t['hairPatch']).reshape(-1, 3); c = c[np.argsort(c.sum(1))[:len(c) * 3 // 4]].mean(0); q = np.hypot(x / a, y / b); rs = np.random.RandomState(3); front = np.clip((y + b * 0.15) / (b * 0.6), 0, 1); u = y * 0.8 + 0.055 * x * x * np.sign(-1) + 0.6 * np.sin(x * 0.5)
    n = cv2.GaussianBlur(f32(rs.normal(0, 1, 4096)), (0, 0), 3).ravel(); n = n / n.std(); n = n[(np.abs(u * 14 + (x > 0) * 900) % 4096).astype(int)]; l = (0.92 + 0.13 * n + 0.6 * bell(q - 0.55, 0.2) * (0.7 + 0.2 * n)) * (1 - 0.35 * np.clip(q - 0.75, 0, 1) * 4 * 0.5); I2 = l[..., None] * c
    skin = patch(I, (t['mouth'][0] - 4, 13, t['mouth'][0] + 4, 17)).mean((0, 1)); pa = (bell(x + 0.25 * np.sin(y * 0.7), 0.55) * front * 0.7)[..., None]; return I2 * (1 - pa) + skin * 0.75 * pa, (q < 1).astype(np.uint8)


def white(rgb, m, wool):   # the same folds in the white of the shift: how light each place is spread over all of it, and the tooth of the wool kept
    g = rgb @ f32([0.114, 0.587, 0.299]); a, b = np.percentile(g[m > 0], [3, 97]); t = np.clip((g - a) / (b - a), 0, 1.15); low = cv2.GaussianBlur(t, (0, 0), 7); return np.clip((0.44 + 0.56 * low + 0.28 * (t - low))[..., None] * wool * 1.02, 0, 250)


# ================================================================ the first painting: the shawl
look = sys.argv[1] if len(sys.argv) > 1 else ''
if look: os.makedirs(look, exist_ok=True)
A, a = painting('lyra', look); t = TABLE['lyra']; sh = a.shape; y, x = grid(sh); W0 = sh[1] // S
shawl = poly(sh, t['shawl']) & a; head = poly(sh, t['head']) & a; arm = {k: poly(sh, p) & a & (1 - shawl) for k, p in t['arms'].items()}; body = a & (1 - shawl) & (1 - head) & (1 - arm['R']) & (1 - arm['L'])
put('headA', A, head); put('shawl', A, shawl, rim=0.8); EYES, LIPS = faces(A, head, t, 'A')
hm = poly(sh, t['hair']) & head; hm |= poly(sh, [(48, 30), (82, 30), (77, 42), (54, 42)]); put('crownA', *crown(A, t, 20.6, 19)); put('headAr', np.where(hm[..., None] > 0, hair(sh, t, dict(I=A)), cv2.GaussianBlur(A, (0, 0), 4) * 0.8), head | hm)
# her bodice, whole: its line at the shoulders is under the shawl; drawn in at the band, full over the breast, gathered a little under the yoke
bod = poly(sh, t['bodice']); m0, fine = tooth(A, t['clothPatch'], sh, 5); u = (x - t['middle'] - 0.2) / 28; w = t['waist']
form = 1.12 - 0.42 * np.abs(u + 0.18) ** 1.8 + 0.1 * bell(y - w + 35, 11) * bell(np.abs(u) - 0.42, 0.3) - 0.13 * bell(y - w + 20, 6) + 0.06 * np.sin(u * 21 + 1.4 * np.sin(y / 9)) * np.clip((y - w + 23) / 20, 0, 1) - 0.2 * bell(y - w - 2.5, 1.6) - 0.22 * bell(u, 0.022) * (y > 66)
bodice = m0 * form[..., None] + fine * 0.8; plain = m0 * form[..., None] + fine * 0.35; skin = poly(sh, t['neck']) & bod; throat = f32(cv2.inpaint(A.clip(0, 255).astype(np.uint8), (skin & (1 - head)) * 255, 5, cv2.INPAINT_TELEA)); put('torsoA', np.where(skin[..., None] > 0, throat, bodice), bod)
own = body.copy(); own[:w * S] = 0; sk = own | poly(sh, t['band']); sk[:w * S] = 0; sk &= 1 - poly(sh, *t['below'][:1]); sk &= 1 - poly(sh, t['below'][1]); own &= 1 - poly(sh, t['overSkirt']); skirt = fill(A, sk & (1 - own), own & sk); put('skirtA', skirt, sk)
FOOT = {}
for k in 'RL':   # a boot; the leg of it goes on up under the skirt
    x0, x1 = t['boots'][k]; top = t['boots']['top']; q = body.copy(); q[:, :x0 * S] = 0; q[:, x1 * S:] = 0; q[:top * S] = 0; I = A.copy(); r = np.where(q[(top + 2) * S])[0]
    for Y in range((top - 32) * S, top * S): I[Y] = A[top * S + (top * S - Y) % (13 * S)] * 0.8; q[Y, r[0]:r[-1] + 1] = 1
    put('boot' + k, I, q); FOOT[k] = (I, q)
arms(A, arm, t, 'A')
for k in 'RL': j = t['joints'][k]; put('hand0' + k, *strip(A, arm[k], j[2], j[3], 13, 4, 6, 24))
# from behind: the shawl's point down her back, its edge ribbed; and its two ends hung over her forearms, the hands gone in under them: "her hands in its folds" (l.2315)
m1, wool = tooth(A, t['woolPatch'], sh, 1.5); q = poly(sh, t['shawlBack']); u = (x - t['middle']) / 50; v = (y - 44) / 108; l = 0.94 * (1 - 0.28 * u ** 2 + 0.1 * np.sin((np.abs(u) * 1.25 + v) * 19) * np.clip(v * 3, 0, 1) - 0.48 * (v > 0) * np.clip(np.abs(u) + v - 0.9, 0, 1)); ed = cv2.distanceTransform(q, cv2.DIST_L2, 3) / S; l = np.where((ed < 3.4) & (y > 96), l * (0.8 + 0.24 * (np.sin((x - y) * 1.9) > 0)), l); put('shawlr', m1 * l[..., None] + wool * 1.3, q, rim=0.8)
D2 = np.zeros(sh[:2] + (3,), np.float32); dm = np.zeros(sh[:2], np.uint8)
for i, p in enumerate(t['folds']):   # each end of the shawl hung over a forearm: its folds fall straight, a little gathered where the arm lifts it, the edge ribbed and worn
    q = (cv2.GaussianBlur(f32(poly(sh, p)), (0, 0), 3) > 0.5).astype(np.uint8); cx = f32(p)[:, 0].mean(); u = (x - cx) + (y - 86) * (0.1 if i else -0.1); l = 0.96 + 0.12 * np.sin(u * 0.5 + 0.9 * np.sin(y / 17) + i) + 0.05 * np.sin(u * 1.1 + 0.6 * np.sin(y / 9) + 1.3) + 0.12 * bell(y - 114, 7) - 0.24 * bell(y - 127, 5) - 0.16 * np.clip((92 - y) / 8, 0, 1); ed = cv2.distanceTransform(q, cv2.DIST_L2, 3) / S; l = np.where((ed < 2.6) & (y > 104), l * (0.76 + 0.26 * (np.sin((x + y) * 1.7) > 0)), l); l = l * (1 - 0.3 * bell(ed, 1.2)); D2 = np.where(q[..., None] > 0, m1 * l[..., None] + wool * 1.4, D2); dm |= q
put('drape', D2, dm, rim=0.72)

# ================================================================ the second: the shift and the borrowed coat
B, b = painting('lyra_coat', look); T = TABLE['lyra_coat']; sb = b.shape; Y, X = grid(sb); mid = T['middle']
hb = poly(sb, T['head']) & b; HR = hair(sb, T, dict(I=B)); side = np.abs(X - mid) > 11.6; low = ends(sb, T, lambda u: 66 - 0.0 * u, 11); fore = hb & (1 - ((side & (Y > 50) & (low == 0)).astype(np.uint8))); loose = np.zeros(sb[:2], np.uint8)
for p, w0 in T['strands']:   # and a few strands that have come forward over the collar
    p = f32(p); u = np.linspace(0, 1, 60)[:, None]; c3 = (1 - u) ** 2 * p[0] + 2 * u * (1 - u) * p[1] + u ** 2 * p[2]
    for i in range(59): cv2.line(loose, tuple(int(v) for v in np.round(c3[i] * S)), tuple(int(v) for v in np.round(c3[i + 1] * S)), 1, max(1, int(round(w0 * S * (1 - 0.86 * (i / 59) ** 1.3)))))
B2 = B; face_ = fore; put('headB', B, fore); put('strands', HR * 1.1, loose); faces(B, hb, T, 'B'); q = (hb | poly(sb, T['hair'], [(61.6, 40), (111.4, 40), (111, 60), (108, 84), (65, 84), (62, 60)])) & ends(sb, T, lambda u: 74 - 0.013 * (u - mid) ** 2, 5); put('crownB', *crown(B, T, 21.4, 19)); put('headBr', hair(sb, T, dict(I=B)), q)
sl = {k: poly(sb, p) & b & (1 - hb) for k, p in T['sleeves'].items()}; hd = {k: poly(sb, p) & b for k, p in T['hands'].items()}; coat = b & (1 - hb) & (1 - sl['R']) & (1 - sl['L']); boots = poly(sb, T['below'][0]) | poly(sb, T['below'][1]) | poly(sb, T['below'][2]); w = T['waist']; opening = poly(sb, T['opening'])
under = poly(sb, T['bodice']); tor = coat & under; nk = poly(sb, T['neck']); TB = np.where((nk & hb)[..., None] > 0, B, fill(B, under & (1 - tor) & (1 - nk), tor & (1 - opening) & (1 - cv2.dilate(nk, np.ones((31, 41), np.uint8))))); put('torsoB', TB, under); sk = coat.copy(); sk[:w * S] = 0; sk[T['foot'] * S:] = 0; sk &= 1 - boots; put('skirtB', B, sk)
# the coat drawn shut: the cloth of its right side carried over the opening, lapped, the shift showing at the neck; and her back, one cloth, a seam down it, a half-belt
whole = coat | under; whole[T['hem'] * S:] = 0; whole = cv2.morphologyEx(whole, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)); c, l, st, _ = cv2.connectedComponentsWithStats(whole, connectivity=4); whole = (l == 1 + st[1:, 4].argmax()).astype(np.uint8); whole = np.minimum(np.maximum.accumulate(whole, 1), np.maximum.accumulate(whole[:, ::-1], 1)[:, ::-1]) & (1 - boots); x0 = min(p[0] for p in T['opening']); SH = np.where((under & (1 - tor))[..., None] > 0, TB, B)
sub = cv2.remap(B, f32(np.where(X > x0, x0 - 30.4 + (X - x0) * 0.8, X) * S), f32(np.where(Y < 104, 208 - Y, Y) * S), cv2.INTER_LINEAR); k = np.maximum(cv2.GaussianBlur(f32(opening), (0, 0), 3), opening)[..., None]; SH = SH * (1 - k) + sub * k; e = X - np.interp(Y, *zip(*T['lap'])); SH *= (1 - 0.42 * bell(np.clip(e, 0, 9), 2.2) * (e >= 0) + 0.1 * bell(e + 1.2, 1))[..., None]
vee = poly(sb, T['vee']); wl = patch(B, T['shiftPatch']).mean((0, 1)); SF = np.where((vee & (1 - nk))[..., None] > 0, wl * 0.86, SH); SF = np.where((vee & nk)[..., None] > 0, B, SF) * (1 - 0.5 * f32(cv2.dilate(vee, np.ones((7, 7), np.uint8)) & (1 - vee)))[..., None]
hem = sk.copy(); hem[:(T['hem'] - 7) * S] = 0; low = whole.copy(); low[:w * S] = 0; up = whole & under; put('torsoS', SF, up); lay = lambda I: np.where((hem & (1 - whole))[..., None] > 0, B, I); put('skirtS', lay(SF), low | hem)
fx = np.where((X > mid - 24.4) & (X < mid + 22), mid - 23.4 - (X - mid + 24.4) * 0.44, X); pl = (Y > 64) & (Y < 104) & (np.abs(X - mid) < 45 - np.clip(74 - Y, 0, 10) * 1.4); fx = np.where(pl, mid - 26.4 - np.abs(np.mod(X, 40) - 20), fx); fy = np.where(pl, 104 + np.abs(np.mod(Y, 44) - 22) * 0.9, Y); BK = cv2.remap(SH, f32(fx * S), f32(fy * S), cv2.INTER_LINEAR); c0 = patch(B, (52, 150, 62, 200)).mean((0, 1)); BK = np.where(((Y < 67.4) & (np.abs(X - mid) < 26.4 - 0.5 * np.clip(62 - Y, 0, 12)))[..., None], c0 * (1 - 0.35 * (np.abs(Y - 66.4) < 1))[..., None], BK)
sm = np.abs(X - mid); by, bw = T['belt']; l = np.clip(1.06 - 0.3 * ((X - mid + 8.4) / 50) ** 2, 0.5, 1.1) * (1 - 0.4 * bell(sm, 0.9) - 0.16 * bell(sm - 5, 3.4) * (Y > 150)) * np.where((np.abs(Y - by) < 4.6) & (sm < bw), 1.22, 1) * (1 - 0.45 * ((np.abs(Y - by - 5) < 0.8) & (sm < bw))); BK = BK * l[..., None]
for q in (-15, 15): cv2.circle(BK, (int((mid + q) * S), int(by * S)), 5, (38, 92, 116), -1, cv2.LINE_AA)
put('torsoBr', BK, up); put('skirtBr', lay(BK), low | hem); arms(B, {k: sl[k] & (1 - hd[k]) for k in 'RL'}, T, 'B')
for k in 'RL': j = T['joints'][k]; put('hand1' + k, *strip(B, hd[k], j[2], j[3], 15, 4, 6, 24))

# ================================================================ the shift. "A shift of white wool, new"; "sandals of pale leather"; "around her neck a gorget of thin gold" (Book One, l.2912, 2914)
SHIFT = {}
if os.path.exists(os.path.join(HERE, 'src', 'lyra_shift.png')):
    n = SHIFT = {**t, **{k: v for k, v in TABLE['lyra_shift'].items() if v is not None}}; C, c = painting('lyra_shift', look); sc = c.shape; hc = poly(sc, n['head']) & c; am = {k: poly(sc, p) & c for k, p in n['arms'].items()}; bd = c & (1 - am['R']) & (1 - am['L']); up = poly(sc, n['bodice']); own = bd & (1 - hc) & up
    put('headW', C, hc); faces(C, hc, n, 'W'); put('torsoW', fill(C, up & (1 - own) & (1 - hc), own), up); q = own.copy(); pl = poly(sc, n['neck']); own &= 1 - cv2.dilate(pl, np.ones((9, 9), np.uint8)); put('torsoWr', fill(C, up & (1 - own), own), up); sk = bd.copy(); sk[:n['waist'] * S] = 0; sk &= 1 - poly(sc, n['below'][0]); sk &= 1 - poly(sc, n['below'][1]); put('skirtW', C, sk); arms(C, am, n, 'W')
    for k in 'RL':
        x0, x1 = n['boots'][k]; top = n['boots']['top']; q = bd.copy(); q[:, :x0 * S] = 0; q[:, x1 * S:] = 0; q[:top * S] = 0; I = C.copy(); r = np.where(q[(top + 2) * S])[0]
        for i in range((top - 32) * S, top * S): I[i] = C[top * S + (top * S - i) % (13 * S)] * 0.9; q[i, r[0]:r[-1] + 1] = 1
        put('sandal' + k, I, q)
else:   # until it is painted: the first painting's folds in the white of the second one's shift, and the second one's head, before the wire
    lum = lambda z: z @ f32([0.114, 0.587, 0.299]); wb = patch(B, T['shiftPatch']).reshape(-1, 3); wool = np.percentile(wb, 80, axis=0); tw = white(plain, bod, wool); put('torsoWr', tw * (1 - 0.4 * (np.abs(y - 57 - 0.02 * (x - t['middle']) ** 2) < 0.7))[..., None], bod); put('torsoW', np.where(skin[..., None] > 0, throat, tw) * (1 - 0.45 * (cv2.dilate(skin, np.ones((7, 7), np.uint8)) & (1 - skin)))[..., None], bod)
    own = body.copy(); own[:t['waist'] * S] = 0; sk = own | poly(sh, t['band']); sk[:t['waist'] * S] = 0; sk &= 1 - poly(sh, t['below'][0]); sk &= 1 - poly(sh, t['below'][1]); put('skirtW', white(skirt, sk, wool) * (1 - 0.3 * bell(y - t['waist'] - 2, 1.2))[..., None], sk)
    mx, my, mr = T['mark']; q = ((np.hypot(X - mx, Y - my) < mr) * 255).astype(np.uint8); HB = f32(cv2.inpaint(B2.clip(0, 255).astype(np.uint8), q, 7, cv2.INPAINT_TELEA)); gy = 56.6 - 0.032 * (X - mid) ** 2; g = (np.abs(Y - gy) < 1.7) & (np.abs(X - mid) < 11.4) & (face_ > 0); gold = f32([64, 148, 190]) * (0.62 + 0.55 * bell(Y - gy + 0.5, 0.8) + 0.2 * bell(X - mid + 4, 3))[..., None]; HB = np.where(g[..., None], gold, HB); put('headW', HB, face_)
    faces(HB, hb, T, 'W'); cu = t['cuff']; am = {}
    for k in 'RL':
        j = t['joints'][k]; c, q = sleeve(A, arm[k], t, j); put('armU' + k + 'W', white(c, q, wool), q); c, q = strip(A, arm[k], j[1], j[2], 16, 9, 3, ARM); cf = (grid(q.shape)[0] < 9 + cu).astype(np.uint8) & q; put('armF' + k + 'W', np.where(cf[..., None] > 0, white(c, cf, wool), c), q)
        I, q = FOOT[k]; l = np.clip((lum(cv2.GaussianBlur(I, (0, 0), 1.4)) - 14) / 70, 0, 1)[..., None]; sn = patch(A, t['skinPatch'][k]).mean((0, 1)); m2 = 50 if k == 'R' else 80; d = -1 if k == 'R' else 1; q = q.copy(); q[:308 * S] &= (np.abs(x[:308 * S] - m2) < 5.8).astype(np.uint8); st = (np.abs(y - 316 - np.abs(x - m2 - d * 3) * 0.35) < 1.3) | (np.abs(y - 326 - np.abs(x - m2 - d * 3) * 0.35) < 2) | (y > 335.4); put('sandal' + k, np.where(st[..., None], f32([120, 160, 188]) * (0.55 + 0.5 * l), sn * (0.55 + 0.55 * l)), q)

# ================================================================ hands she was not painted with, in her own skin and rag: closed; and with a finger or two held out
def fist(k, fingers):
    y, x = grid((40 * S, 26 * S)); y = y - 4; x = x - 13; d = -1 if k == 'R' else 1; m = np.zeros(y.shape, np.uint8); l = np.zeros(y.shape, np.float32)
    def blob(cx, cy, rx, ry, s=1.0): q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; v = s * (0.5 + 0.42 * np.sqrt(np.clip(1 - q, 0, 1)) + 0.1 * (x - cx) / rx - 0.12 * (y - cy) / ry); l[q < 1] = v[q < 1]; m[q < 1] = 1
    def bar(x0, y0, x1, y1, r): dx, dy = x1 - x0, y1 - y0; u = np.clip(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); q = np.hypot(x - x0 - dx * u, y - y0 - dy * u) / (r * (1 - 0.18 * u)); v = 0.52 + 0.44 * np.sqrt(np.clip(1 - q * q, 0, 1)); l[q < 1] = v[q < 1]; m[q < 1] = 1
    bar(0, -4, 0, 5, 5.2); blob(0, 9, 7.2, 7.4)
    for i in range(fingers): bar(-d * (3.6 - 4.2 * i), 12, -d * (3.4 - 3.4 * i), 25 - 1.4 * i, 2.1)
    for i in range(4): blob(d * (-5 + 3.4 * i), 14 - 0.35 * abs(i - 1) - (0 if i >= fingers else 0.6), 2.1, 3.4, 1.0 if i >= fingers else 0.8)
    bar(-d * 6, 6, -d * 1.6, 11.5, 2.3); sn = np.percentile(patch(A, t['skinPatch'][k]).reshape(-1, 3), 70, axis=0) * f32([0.92, 0.92, 1.04]); I = np.clip(l, 0.2, 1.05)[..., None] * sn * 1.04
    if k == 'R': r = (np.abs(y - 7 + 0.12 * x) < 4.8) & (m > 0); v = 0.62 + 0.3 * np.sqrt(np.clip(1 - (x / 8) ** 2, 0, 1)) - 0.2 * (np.abs(np.mod(y + 0.2 * x, 3.1)) < 0.6); I = np.where(r[..., None], v[..., None] * np.percentile(patch(A, t['ragPatch']).reshape(-1, 3), 75, axis=0) * 1.12, I)
    return I, m
for k in 'RL':
    for n, f in ((2, 0), (3, 2 if k == 'R' else 1)): put('hand%d%s' % (n, k), *fist(k, f), rim=0.8)
# her slate, wiped and written on; the chalk; the stool of the Rite, in two pieces. None of these is in a painting [PROPOSED]
rng = np.random.RandomState(229)
def slate(words):   # a school slate in a wooden frame, as long as her forearm. "Then she wrote four words and turned it around" (l.3844)
    w, h = 52, 38; y, x = grid((h * S, w * S)); n = cv2.GaussianBlur(f32(rng.normal(0, 1, (h * S, w * S))), (0, 0), 3) * 9; I = f32([58, 80, 104]) * (1 + 0.1 * np.sin((y + 0.2 * x) * 2.4))[..., None]; q = (x > 4) & (x < w - 4) & (y > 4) & (y < h - 4); I = np.where(q[..., None], f32([50, 46, 44]) + (n * 1.4 + 6 * bell(x - y - 6, 9) + (0 if words else 4 * np.sin(x / 3 + y)))[..., None], I); I = np.where((q & ~((x > 5.2) & (y > 5.4)))[..., None], I * 0.5, I)
    for py, x0, x1 in ((12, 9, 23), (12, 27, 42), (20, 9, 18), (20, 22, 39)) if words else []: px = np.arange(x0 * S, x1 * S); r = rng.rand(9) * 6; cv2.polylines(I, [np.stack([px, (py + 1.5 * np.sin(px / S * 2.3 + r[0]) + np.sin(px / S * 3.7 + r[1])) * S], 1).astype(np.int32)], False, (196, 204, 206), 3, cv2.LINE_AA)
    return I, np.ones((h * S, w * S), np.uint8)
put('slate0', *slate(False), rim=0.7); put('slate1', *slate(True), rim=0.7); put('chalk', np.full((9 * S, 3 * S, 3), 214.0, np.float32), np.ones((9 * S, 3 * S), np.uint8), rim=0.85)
def wood(h, w, k=1.0): y, x = grid((h * S, w * S)); return f32([60, 88, 122]) * (k * (0.92 + 0.12 * np.sin(y * 1.9 + np.sin(x / 9) * 2) + 0.05 * np.sin(y * 5.3)))[..., None]
I = wood(6, 60); I[:S] *= 1.25; I[-S * 2:] *= 0.62; put('stoolS', I, np.ones((6 * S, 60 * S), np.uint8), rim=0.8); q = poly((92 * S, 60 * S), [(4.6, 0), (9.4, 0), (5, 92), (1, 92)], [(50.6, 0), (55.4, 0), (59, 92), (55, 92)], [(5, 54), (55, 54), (55, 57), (5, 57)]); put('stoolL', wood(92, 60, 0.86), q, rim=0.8)

# ================================================================ written down
C = os.path.join(HERE, 'cut'); cv2.imwrite(os.path.join(C, 'lyra.png'), small(A, a, S * 2, 0.72, sides=False)); cv2.imwrite(os.path.join(C, 'lyra_coat.png'), small(B, b, S * 2, 0.72, sides=False))
order = sorted(PARTS, key=lambda n: (-PARTS[n][0].shape[0], n)); WW = 512; px = py = row = 0; at = {}
for n in order:
    h, w = PARTS[n][0].shape[:2]
    if px + w + 1 > WW: px = 0; py += row + 1; row = 0
    at[n] = (px, py); px += w + 1; row = max(row, h)
sheet = np.zeros((py + row, WW, 4), np.uint8); tab = {}
for n in order: im, X0, Y0 = PARTS[n]; h, w = im.shape[:2]; X1, Y1 = at[n]; sheet[Y1:Y1 + h, X1:X1 + w] = im; tab[n] = [X1, Y1, w, h, X0, Y0]
# (the game keeps it in 255 colours: chosen here, so that her face, her hands and the gold at her neck have their share of them)
px = sheet[sheet[..., 3] > 0][:, :3]; fine = np.concatenate([PARTS[n][0][PARTS[n][0][..., 3] > 0][:, :3] for n in PARTS if re.match(r'f_|head[ABW]$|hand|armF', n)]); pick = lambda q, n: q[np.linspace(0, len(q) - 1, n).astype(int)]
cv2.setRNGSeed(229); _, _, pal = cv2.kmeans(f32(np.concatenate([pick(px, 24000), pick(fine, 24000)])), 250, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5), 1, cv2.KMEANS_PP_CENTERS); pal = np.round(pal).astype(np.uint8); p32 = f32(px)
near = np.concatenate([((p32[i:i + 4096, None] - f32(pal)[None]) ** 2).sum(2).argmin(1) for i in range(0, len(p32), 4096)]); sheet[sheet[..., 3] > 0] = np.concatenate([pal[near], np.full((len(near), 1), 255, np.uint8)], 1)
cv2.imwrite(os.path.join(C, 'lyra-parts.png'), sheet); print('pieces', len(tab), 'on', sheet.shape[1], 'x', sheet.shape[0])
J = os.path.join(HERE, '..', '..', '..', 'js', 'figs229b.js'); s = open(J).read(); mids = dict(A=t['middle'], B=mid, W=SHIFT.get('middle', mid), dressW=SHIFT.get('middle', t['middle']))
q = '  const MID = ' + json.dumps(mids).replace('"', '') + ';   // the middle of each painted head, and of the white dress\n  const PARTS = {' + ', '.join('%s: %s' % (n, json.dumps(tab[n], separators=(',', ':'))) for n in sorted(tab)) + '};'
s, done = re.subn(r"(  // PARTS \([^\n]*\n).*?\n(  // PARTS end)", lambda m: m.group(1) + q + '\n' + m.group(2), s, flags=re.S); assert done == 1; open(J, 'w').write(s)
# her face for talk, 96 square like the others and on their dark ground: her eyes 11.3 apart, 18 down; and where her features are, for js/portraits.js
k = 11.3 / (EYES[1][0] - EYES[0][0]); ox = 45.2 - k * (EYES[0][0] + EYES[1][0]) / 2; oy = 18 - k * (EYES[0][1] + EYES[1][1]) / 2; M = f32([[k / S, 0, ox], [0, k / S, oy]]); q = 4; M4 = M * q; g = cv2.GaussianBlur(f32(cv2.erode(a, np.ones((3, 3), np.uint8))), (0, 0), 1.2)[..., None]
f4 = cv2.warpAffine(np.dstack([A * g, g]), M4, (96 * q, 96 * q), flags=cv2.INTER_LINEAR); f4 = cv2.resize(f4, (96, 96), interpolation=cv2.INTER_AREA); im = f4[..., :3] * 1.04 + f32([18, 20, 28]) * (1 - f4[..., 3:]); im = np.clip(im + 0.5 * (im - cv2.GaussianBlur(im, (0, 0), 0.8)), 0, 255); cv2.imwrite(os.path.join(HERE, '..', '..', '..', 'img', 'p_lyra.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 92])
r5 = lambda v: float(round(v * 4) / 4); row = [r5(k * EYES[0][0] + ox), 18, r5(k * EYES[1][0] + ox), 18, r5(k * LIPS[0] + ox), r5(k * LIPS[1] + oy), 7]; J = os.path.join(HERE, '..', '..', '..', 'js', 'portraits.js'); s = open(J).read(); s, done = re.subn(r'( lyra: )\[[\d., ]+\](?=, vane)', lambda m: m.group(1) + '[' + ', '.join('%g' % v for v in row) + ']', s); assert done == 1; open(J, 'w').write(s); print('face for talk', row)
if look: b2 = cv2.resize(sheet, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST); cv2.imwrite(os.path.join(look, 'pieces.png'), np.where(b2[..., 3:] > 0, b2[..., :3], np.full_like(b2[..., :3], 120)))
