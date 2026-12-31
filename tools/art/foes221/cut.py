#!/usr/bin/env python3
"""Phase 222: the five approved paintings cut out of their plain grounds, at the size the game draws its foes.

  python3 tools/art/foes221/cut.py [out-folder]      # src/<name>.jpg -> <out>/<name>.png (RGBA, hard edge) and <out>/sheet.png
  python3 tools/art/foes221/cut.py --fine [names]    # (Phase 229) and for those whose painting is large enough, cut/<name>-fine.png: the same crop at
                                                     # twice the height, for the moving figure to take its colours from (FINE in js/moves221.js)

The ground is told from the figure by its colour, row by row (the light falls off down each painting), and by GrabCut. What
a machine cannot tell is drawn by hand below, in the painting's own pixels (467 x 830): the feet and their shadows, the
shafts, and what is pale like the ground (Aurel Sant's white band). tools/art/foes221/bake.js puts the results in the game.
"""
import os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
# name: h = the height in game pixels; feet = [row, polygons]: below that row only the polygons are the figure
#       red = from this row down to the feet only what is red is the figure (a shadow lies behind the hem)
#       fg / bg = polygons that are / are not the figure; lines = [x0, y0, x1, y1, width]: shafts and chains
P = {
  'teller': dict(h=160, feet=[668, [[(158, 660), (224, 660), (219, 720), (214, 770), (190, 782), (160, 799), (122, 802), (115, 790), (122, 778), (150, 765), (163, 742), (160, 715)],
                                     [(286, 660), (352, 660), (350, 725), (358, 755), (380, 790), (374, 808), (345, 815), (325, 808), (315, 787), (302, 786), (302, 755), (295, 728)]]],
                 fg=[[(253, 263), (330, 263), (330, 350), (200, 350), (200, 263)]]),
  'golem': dict(h=160, feet=[690, [[(120, 680), (180, 680), (184, 705), (178, 735), (177, 750), (106, 750), (104, 740), (112, 715), (119, 700)],
                                    [(305, 680), (363, 680), (366, 705), (372, 725), (384, 742), (380, 749), (314, 749), (298, 733), (297, 722), (311, 715), (303, 700)]]],
                 bg=[[(364, 600), (467, 560), (467, 720), (372, 722), (360, 690)], [(186, 610), (212, 632), (214, 655), (276, 655), (282, 690), (182, 690)]]),
  'flambeau': dict(h=160, red=660, feet=[738, [[(158, 730), (228, 730), (226, 772), (190, 780), (172, 790), (145, 790), (143, 778), (163, 762)],
                                       [(292, 730), (340, 730), (345, 765), (353, 790), (345, 806), (315, 806), (303, 790), (298, 760)]]],
                   lines=[(94, 352, 92, 508, 9)]),
  'lamplighter': dict(h=160, feet=[712, [[(180, 700), (234, 700), (232, 765), (212, 776), (180, 788), (148, 786), (146, 772), (170, 758), (186, 735)],
                                          [(290, 700), (344, 700), (340, 735), (360, 768), (364, 790), (352, 802), (322, 802), (306, 780), (298, 760), (298, 730)],
                                          [(99, 700), (113, 700), (114, 770), (118, 775), (110, 789), (102, 789), (97, 776), (101, 770)]]],
                      lines=[(98, 210, 107, 785, 12)], fg=[[(62, 88), (130, 88), (130, 190), (62, 190)]], bg=[[(353, 684), (395, 670), (395, 712), (345, 712)]]),
  'sant': dict(h=160, red=650, feet=[728, [[(170, 720), (217, 720), (214, 770), (195, 785), (172, 802), (150, 800), (148, 788), (166, 768), (176, 745)],
                                   [(290, 720), (330, 720), (334, 750), (352, 780), (348, 806), (320, 806), (302, 790), (294, 770)],
                                   [(102, 720), (114, 720), (115, 778), (120, 783), (113, 798), (107, 797), (104, 783), (106, 778)]]],
               lines=[(101, 200, 109, 790, 10)], fg=[[(226, 230), (262, 230), (262, 720), (232, 720)]], flame=[(82, 10, 125, 146)]),
  # Phase 228: the slag-ghast (570 x 993; story of it in the phase's record). His ground is grey and so is he: his outline is drawn by hand
  'slagghast': dict(h=170, ext='.png', pale=(158, 200), holes=60, feet=[800, [[(224, 795), (306, 795), (302, 850), (299, 890), (299, 922), (268, 940), (240, 951), (212, 950), (191, 941), (192, 925), (214, 905), (232, 884), (228, 850)],
                                                    [(338, 795), (424, 795), (419, 850), (411, 888), (436, 932), (441, 947), (420, 957), (378, 956), (368, 934), (350, 918), (351, 890), (344, 850)],
                                                    [(144, 795), (160, 795), (175, 944), (170, 954), (158, 954), (151, 945)]]],
                    lines=[(107, 320, 162, 930, 20)],
                    fg=[[(60, 280), (140, 272), (142, 298), (68, 310)],
                        [(260, 130), (268, 113), (268, 97), (276, 83), (300, 68), (318, 63), (326, 65), (349, 75), (364, 91), (374, 107), (364, 122), (369, 134), (364, 150), (352, 160), (350, 176), (385, 192), (424, 216), (446, 222), (456, 250), (458, 275), (459, 300), (461, 330), (465, 362), (479, 377), (478, 430), (476, 490), (460, 490), (440, 430), (430, 385), (412, 350), (400, 345), (385, 285), (268, 285), (246, 308), (232, 333), (219, 352), (213, 372), (209, 388), (172, 402), (142, 412), (140, 382), (160, 358), (186, 345), (190, 318), (206, 280), (206, 238), (216, 220), (250, 206), (284, 188), (300, 180), (292, 168), (282, 152), (280, 136)]]),
  'nineteen': dict(h=160, alpha=True),   # Phase 223: it comes with its own ground cut away (nineteen-mix.py)
}


def under(rgb, keep, n):   # (Phase 229) the finer paint is laid under the outline of the small cut, which stays what it was: so its colours go on a few pixels past its own edge
    if n == 1: return np.dstack([rgb, keep * 255.0]).astype(np.uint8)
    m = keep.astype(np.uint8); d, lab = cv2.distanceTransformWithLabels(1 - m, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); at = np.zeros((lab.max() + 1, 3), np.float32); at[lab[m > 0]] = rgb[m > 0]; return np.dstack([np.where((m > 0)[..., None], rgb, at[lab]), (d <= 4) * 255.0]).astype(np.uint8)


def cut_alpha(name, o, n=1):   # a painting that is cut out already: its haze is kept where it is more than half there, and its edge darkened as the others' are
    im = cv2.imread(os.path.join(HERE, 'src', name + '.png'), -1).astype(np.float32); al = im[..., 3] / 255; ys, xs = np.where(al > 0.5); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    H = o['h'] * n; W = round((x1 - x0) * o['h'] / (y1 - y0)) * n; A = al[y0:y1, x0:x1]; a = cv2.resize(A, (W, H), interpolation=cv2.INTER_AREA)
    rgb = cv2.resize(im[y0:y1, x0:x1, :3] * A[..., None], (W, H), interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-4)[..., None]; rgb = np.clip(rgb + 0.6 * (rgb - cv2.GaussianBlur(rgb, (0, 0), 0.9)), 0, 255)
    keep = (a > o.get('edge', 0.55)).astype(np.uint8); c, l, st, _ = cv2.connectedComponentsWithStats(keep, connectivity=4); keep = l == 1 + st[1:, 4].argmax()
    print(name, W, H, 'scale', round(H / (y1 - y0), 4), 'from', (x0, y0)); return under(rgb, keep, n)


def cut(name, o, n=1):   # n: so many times the game's size
    if o.get('alpha'): return cut_alpha(name, o, n)
    im = cv2.imread(os.path.join(HERE, 'src', name + o.get('ext', '.jpg'))); h, w = im.shape[:2]
    lab = cv2.cvtColor(cv2.GaussianBlur(im, (3, 3), 0), cv2.COLOR_BGR2LAB).astype(float)
    e = np.concatenate([lab[:, 4:26], lab[:, w - 26:w - 4]], 1); bg = cv2.GaussianBlur(np.median(e, 1).reshape(h, 1, 3), (1, 41), 0)
    d = np.sqrt((((lab - bg) * [0.55, 1.5, 1.5]) ** 2).sum(2))
    m = np.full((h, w), cv2.GC_PR_BGD, np.uint8); m[d > 22] = cv2.GC_PR_FGD; m[d > 45] = cv2.GC_FGD; m[d < 6] = cv2.GC_BGD; m[:, :3] = m[:, -3:] = 0; m[h - 10:] = 0
    fill = lambda pts, v: cv2.fillPoly(m, [np.array(pts, np.int32)], v)
    for q in o.get('bg', []): fill(q, 0)
    for x0, y0, x1, y1, t in o.get('lines', []): cv2.line(m, (x0, y0), (x1, y1), cv2.GC_PR_FGD, t); cv2.line(m, (x0, y0), (x1, y1), 1, max(2, t - 5))
    for x0, y0, x1, y1 in o.get('flame', []):   # the flame itself, and not the glow round it
        q = im[y0:y1, x0:x1].astype(int); hot = (q[..., 2] - q[..., 0] > 95) & (q[..., 2] > 200); m[y0:y1, x0 - 30:x1 + 30] = 0; m[y0:y1, x0:x1] = np.where(hot, 1, 0)
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = ((m == 1) | (m == 3)).astype(np.uint8)
    for q in o.get('fg', []): cv2.fillPoly(a, [np.array(q, np.int32)], 1)
    line = np.zeros_like(a); hand = np.zeros_like(a)
    for x0, y0, x1, y1, t in o.get('lines', []): cv2.line(line, (x0, y0), (x1, y1), 1, t)
    for q in o.get('fg', []): cv2.fillPoly(hand, [np.array(q, np.int32)], 1)
    row, polys = o['feet']; f = np.zeros_like(a); cv2.fillPoly(f, [np.array(q, np.int32) for q in polys], 1); a[row:] = f[row:]
    if 'red' in o: q = im[o['red']:row].astype(int); a[o['red']:row] &= ((q[..., 2] - q[..., 1] > 18) | (f[o['red']:row] > 0) | (line[o['red']:row] > 0) | (hand[o['red']:row] > 0)).astype(np.uint8)   # above the feet: the shadow behind a red hem is grey
    for q in o.get('bg', []): cv2.fillPoly(a, [np.array(q, np.int32)], 0)
    if 'pale' in o:   # what a hand-drawn outline took in of the pale ground, eaten back from the edge (lighter than this, right of this column: the hammer's steel is as light); and pinholes shut
        g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
        for _ in range(9): a[(a > 0) & (cv2.erode(a, np.ones((3, 3), np.uint8)) == 0) & (g > o['pale'][0]) & (np.arange(w) > o['pale'][1]) & (np.ptp(im.astype(int), 2) < 40)] = 0
        c, l, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4); a[np.isin(l, [i for i in range(1, c) if st[i, 4] < o['holes']])] = 1
    c, l, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8); big = st[1:, 4].max(); a = np.isin(l, [i for i in range(1, c) if st[i, 4] > big * 0.004]).astype(np.uint8)
    ys, xs = np.where(a); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; H = o['h']; k = H / (y1 - y0); W = round((x1 - x0) * k) * n; H *= n; k *= n
    A = a[y0:y1, x0:x1].astype(np.float32); al = cv2.resize(A, (W, H), interpolation=cv2.INTER_AREA)
    # the colours come from a little inside the edge (the pale ground bleeds into the last pixel or two of the paint)
    I = cv2.erode(a, np.ones((3, 3), np.uint8), iterations=2)[y0:y1, x0:x1].astype(np.float32) + A * 0.02; wi = cv2.resize(I, (W, H), interpolation=cv2.INTER_AREA)
    rgb = cv2.resize(im[y0:y1, x0:x1].astype(np.float32) * I[..., None], (W, H), interpolation=cv2.INTER_AREA) / np.maximum(wi, 1e-4)[..., None]
    rgb = np.clip(rgb + 0.6 * (rgb - cv2.GaussianBlur(rgb, (0, 0), 0.9)), 0, 255); keep = al > o.get('edge', 0.42)
    rim = keep & ~(np.roll(keep, 1, 0) & np.roll(keep, -1, 0) & np.roll(keep, 1, 1) & np.roll(keep, -1, 1)); hot = (rgb[..., 2] - rgb[..., 0] > 110) & (rgb[..., 2] > 180); rgb = np.where((rim & ~hot)[..., None], rgb * 0.72, rgb)   # the darkened rim the game's other cut-outs have
    print(name, W, H, 'scale', round(k, 4), 'from', (x0, y0))
    return under(rgb, keep, n)


def main():
    if '--fine' in sys.argv:
        for name in sys.argv[2:] or [n for n in P if n != 'slagghast']: cv2.imwrite(os.path.join(HERE, 'cut', name + '-fine.png'), cut(name, P[name], 2))   # (the slag-ghast has slagghast-back.py for it)
        return
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'cut'); os.makedirs(out, exist_ok=True); ims = []
    for n, o in P.items(): s = cut(n, o); cv2.imwrite(os.path.join(out, n + '.png'), s); ims.append(s)
    z = 4; sheet = np.full((max(i.shape[0] for i in ims) * z + 40, sum(i.shape[1] * z + 20 for i in ims), 3), (70, 64, 58), np.uint8); x = 10
    for s in ims:
        b = cv2.resize(s, None, fx=z, fy=z, interpolation=cv2.INTER_NEAREST); r = sheet[20:20 + b.shape[0], x:x + b.shape[1]]; k = b[..., 3:] > 0; r[:] = np.where(k, b[..., :3], r); x += b.shape[1] + 20
    cv2.imwrite(os.path.join(out, 'sheet.png'), sheet)


if __name__ == '__main__': main()
