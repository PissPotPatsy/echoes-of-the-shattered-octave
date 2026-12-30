#!/usr/bin/env python3
"""Phase 228: two more pictures of the slag-ghast for his moving figure (js/figs228.js), both twice the size of his sprite.

  python3 tools/art/foes221/slagghast-back.py      # -> cut/slagghast-big.png (the painting itself, as cut.py cuts it) and
                                                   #    cut/slagghast-back.png (his back, at the same places as his front)

No painting shows his back, so it is put together out of his own front [PROPOSED]: broken slag laid over his shoulders and down to the
waist from pieces of his arms and chest, the cap without its peak, the apron's neck strap and its two strings tied, the edge of
the apron coming round each side, and the grey trousers between. Nothing is brought in from elsewhere, and the same pieces are
chosen every time.
"""
import importlib.util, os
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('cut', os.path.join(HERE, 'cut.py')); C = importlib.util.module_from_spec(sp); sp.loader.exec_module(C)
O = C.P['slagghast']
sized = lambda h: C.cut('slagghast', dict(O, h=h))
RNG = np.random.default_rng(228)


def poly(shape, pts): m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); return m > 0


def quilt(src, ok, H, W, p, lap):
    """a ground H by W laid from pieces p across of src (only where ok), each fitted to its neighbours along the cheapest seam"""
    good = cv2.erode(ok.astype(np.uint8), np.ones((p, p), np.uint8), anchor=(0, 0), borderValue=0)[:src.shape[0] - p, :src.shape[1] - p]
    ys, xs = np.where(good > 0); step = p - lap; out = np.zeros((H + p, W + p, 3), np.float32); done = np.zeros((H + p, W + p), bool); f = src.astype(np.float32)
    for y in range(0, H, step):
        for x in range(0, W, step):
            pick = RNG.choice(len(ys), min(260, len(ys)), replace=False); D = done[y:y + p, x:x + p]; T = out[y:y + p, x:x + p]
            err = [(((f[ys[i]:ys[i] + p, xs[i]:xs[i] + p] - T) ** 2).sum(2) * D).sum() for i in pick]; i = pick[int(np.argsort(err)[RNG.integers(0, 3)])]; q = f[ys[i]:ys[i] + p, xs[i]:xs[i] + p]
            m = np.ones((p, p), bool); e = ((q - T) ** 2).sum(2)
            for ax in (0, 1):
                if (ax == 0 and x == 0) or (ax == 1 and y == 0): continue
                E = (e if ax == 0 else e.T)[:, :lap].copy()
                for r in range(1, p): b = np.pad(E[r - 1], 1, constant_values=1e18); E[r] += np.minimum(np.minimum(b[:-2], b[1:-1]), b[2:])
                c = int(E[-1].argmin()); cut = np.ones((p, p), bool)
                for r in range(p - 1, -1, -1):
                    cut[r, :c] = False
                    if r: lo = max(0, c - 1); c = lo + int(E[r - 1][lo:c + 2].argmin())
                m &= cut if ax == 0 else cut.T
            m |= ~D; T[m] = q[m]; done[y:y + p, x:x + p] = True
    return out[:H, :W]


def flat(im, ok, s):   # the light taken out of it: what is left is the stuff itself
    l = im.astype(np.float32).mean(2); w = cv2.GaussianBlur(ok.astype(np.float32), (0, 0), s) + 1e-3; b = cv2.GaussianBlur(l * ok, (0, 0), s) / w
    return np.clip(im * (74 / np.maximum(b, 12))[..., None], 0, 255)


def main():
    big = sized(894); h, w = big.shape[:2]; ink = big[..., 3] > 0; f = big[..., :3].astype(np.float32); S = (h, w); Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    apron = poly(S, [(214, 212), (331, 212), (340, 270), (362, 330), (374, 420), (386, 706), (150, 696), (166, 480), (180, 340), (196, 290)])
    straps = poly(S, [(208, 222), (230, 120), (246, 120), (236, 222)]) | poly(S, [(308, 118), (324, 118), (336, 222), (316, 222)])
    slag = ink & ~apron & ~straps & (Y > 122) & (Y < 445) & (X > 100)
    slag &= ~poly(S, [(235, 60), (320, 60), (312, 168), (240, 168)])
    slag = cv2.erode(slag.astype(np.uint8), np.ones((5, 5))) > 0
    red = f[..., 2] - np.maximum(f[..., 1], f[..., 0]); fl = flat(f, slag, 26); hot = (red > 34); fl[hot] = f[hot]
    wide = lambda i: np.pad(i, ((0, 900 - i.shape[0]), (0, 900 - i.shape[1])) + ((0, 0),) * (i.ndim - 2)); turned = [(np.asarray(fl), slag), (fl[:, ::-1], slag[:, ::-1]), (np.rot90(fl), np.rot90(slag)), (np.rot90(fl, 3), np.rot90(slag, 3))]   # each piece every way up, or the same crack comes round again
    G = quilt(np.hstack([wide(i) for i, _ in turned]), np.hstack([wide(m) for _, m in turned]), 470, 330, 42, 15)
    G = cv2.addWeighted(G, 1, cv2.GaussianBlur(G, (0, 0), 2), 0, 0)
    B = np.zeros((h, w, 3), np.float32); x0, y0 = 120, 92
    B[y0:y0 + 380, x0:x0 + 300] = G[:380, :300]
    # the light on his back: from above, falling off to the sides and into the small of it; the two blades, and the furrow between
    cx = 268 + 0 * X; u = (X - cx) / 118; L = 1.22 - 0.62 * np.clip(u, -1.2, 1.2) ** 2 - 0.0011 * (Y - 150)
    for s in (-1, 1): L += 0.24 * np.exp(-(((X - cx - s * 46 - (Y - 215) * 0.1 * s) / 27) ** 2 + ((Y - 212) / 46) ** 2)); L -= 0.2 * np.exp(-(((X - cx - s * 40) / 34) ** 2 + ((Y - 276) / 12) ** 2))
    L -= 0.34 * np.exp(-((X - cx) / 6.5) ** 2) * np.clip((Y - 165) / 40, 0, 1); hotB = (B[..., 2] - np.maximum(B[..., 1], B[..., 0]) > 34)[..., None]
    body = np.where(hotB, B, B * np.clip(L, 0.3, 1.5)[..., None])
    out = f.copy(); a = ink.copy()
    # his arms keep their own picture, darker (the kit does that): here everything between them
    arms = (X < 128) | poly(S, [(0, 0), (150, 0), (150, 150), (186, 196), (198, 236), (186, 300), (150, 360), (0, 420), (0, 894), (125, 894), (125, 420)]) | poly(S, [(429, 130), (372, 150), (362, 200), (357, 290), (376, 330), (384, 420), (382, 560), (429, 560)])
    mid = ink & ~arms & (Y > 112) & (Y < 360); out[mid] = body[mid]
    armsHot = ink & arms & (Y < 460) & (X > 90); out[armsHot] = f[armsHot]
    # trousers: his own cloth, from what shows under the apron
    cloth = ink & (Y > 712) & (Y < 800) & (((X > 176) & (X < 240)) | ((X > 294) & (X < 358))); Q = quilt(flat(f, cloth, 22) * np.array([0.93, 0.98, 1.0]), cloth, 560, 300, 40, 14)
    T = np.zeros((h, w, 3), np.float32); Q = Q - cv2.GaussianBlur(Q, (0, 0), 7); T[330:890, 110:410] = np.array([66, 74, 74], np.float32) + 0.8 * Q[:560, :300]; leg = np.where(X < 268, (X - 211) / 54, (X - 325) / 54)
    LT = 1.06 - 0.4 * np.clip(np.abs(leg), 0, 1.25) ** 2.2 + 0.1 * np.sin(Y * 0.055 + np.abs(X - 268) * 0.05) + 0.08 * np.sin(Y * 0.021 - X * 0.05) + 0.16 * np.exp(-((np.abs(leg) - 0.45) / 0.16) ** 2) * np.sin(Y * 0.034 + 1)
    LT -= 0.5 * np.exp(-((X - 268) / (3.5 + np.clip((Y - 470) / 60, 0, 4))) ** 2) * np.clip((Y - 356) / 30, 0.35, 1) + 0.22 * np.exp(-((Y - 478 - 0.0025 * (X - 268) ** 2) / 9) ** 2) * (np.abs(X - 268) < 92)
    LT += 0.14 * np.exp(-(((np.abs(X - 268) - 46) / 32) ** 2 + ((Y - 430) / 40) ** 2)); LT -= 0.18 * np.exp(-((Y - 640) / 6) ** 2) * (np.abs(leg) < 0.8)
    legs = ink & ~arms & (Y >= 352) & (Y < 828); out[legs] = (T * np.clip(LT, 0.2, 1.4)[..., None])[legs]
    boots = ink & (Y >= 828) & (X > 125); bt = cv2.GaussianBlur(f, (0, 0), 3).mean(2)[..., None]; heel = np.where(X < 268, (X - 200) / 50, (X - 340) / 50); boot = np.array([58, 68, 78], np.float32) * (1.05 - 0.35 * np.clip(heel, -1.2, 1.2) ** 2)[..., None] * (0.9 + 0.2 * (bt / 90)); boot *= (0.86 + 0.28 * cv2.GaussianBlur(RNG.random(S), (0, 0), 1.6) / 0.5)[..., None]; boot[(Y > 872)] *= 0.5; boot[(Y > 838) & (Y < 842)] *= 0.7
    out[boots] = boot[boots]
    # the waistband, and the leather coming round from the front at either side, its strings tied over the band
    band = ink & ~arms & (Y >= 350) & (Y < 364); out[band] = out[band] * 0.55
    edge = lambda y: 26 - 0.012 * (y - 360); lft = 196 - (Y - 290) * 0.2; lft = np.where(Y > 480, 158 - (Y - 480) * 0.03, lft); rgt = 352 + (Y - 290) * 0.13; rgt = np.where(Y > 480, 377 + (Y - 480) * 0.03, rgt)
    flap = ink & ~arms & (Y > 286) & (Y < 700) & ((X < lft + edge(Y)) | (X > rgt - edge(Y))); out[flap] = f[flap] * 0.86
    for s in (0, 1): d = np.abs(X - (lft + edge(Y) if s == 0 else rgt - edge(Y))); k = ink & ~arms & (d < 3) & (Y > 286) & (Y < 700); out[k] *= 0.5
    leather = np.array([38, 52, 84], np.float32)
    def string(pts, t, k=1.0):
        m = np.zeros(S, np.uint8); cv2.polylines(m, [np.array(pts, np.int32)], False, 1, t, cv2.LINE_8); d = np.zeros(S, np.uint8); cv2.polylines(d, [np.array(pts, np.int32) + [1, 3]], False, 1, t + 1, cv2.LINE_8)
        d = (d > 0) & (m == 0) & ink; out[d] *= 0.5; m = (m > 0) & ink; out[m] = leather * k * (0.92 + 0.12 * np.sin(X * 0.13 + Y * 0.2))[m][:, None]
    string([(188, 334), (228, 340), (264, 338)], 6); string([(360, 330), (310, 340), (270, 338)], 6); string([(264, 338), (246, 326), (238, 336), (264, 340)], 5, 1.15); string([(270, 338), (290, 325), (298, 336), (270, 340)], 5, 1.15); string([(264, 340), (256, 372), (259, 402)], 5, 0.95); string([(270, 340), (281, 366), (279, 392)], 5, 0.95); cv2.circle(out, (267, 338), 6, [float(v) * 1.25 for v in leather], -1)
    # the neck strap over his shoulders, and round behind the neck
    string([(231, 128), (243, 137), (268, 141), (296, 137), (314, 126)], 9, 1.1)
    # his head from behind: slag, the ear as painted, and the cap with no peak
    head = ink & (Y < 128) & (X > 196) & (X < 326); N = np.zeros((h, w, 3), np.float32); N[0:240, 180:340] = G[200:440, 100:260]; uh = (X - 272) / 46; hh = np.where((N[..., 2] - np.maximum(N[..., 1], N[..., 0]) > 34)[..., None], N, N * np.clip(0.95 - 0.45 * uh ** 2, 0.25, 1)[..., None])
    ear = poly(S, [(300, 66), (323, 62), (322, 96), (304, 100)]); k = head & ~ear & (Y > 60); out[k] = hh[k]
    crown = ink & (Y < 74) & (X > 200) & (X < 326) & ~ear; capc = f[10:46, 236:300].mean((0, 1)); uc = (X - 266) / 60; seam = np.abs((X - 266) / (6 + Y * 0.62)); rib = np.minimum(np.abs(seam - 0.55), np.abs(seam)) < 0.022
    cl = 1.12 - 0.42 * uc ** 2 - 0.004 * Y + 0.05 * np.sin(X * 0.16 + Y * 0.1) + 0.04 * np.sin(Y * 0.3 - X * 0.07); cc = capc[None, None] * np.clip(cl, 0.3, 1.3)[..., None] * np.where(rib, 0.8, 1)[..., None]; cc = cc * (0.95 + 0.1 * RNG.random(S))[..., None]; cc[(Y > 58)] *= 0.72; cc[(Y > 58) & (Y < 61)] *= 0.7
    out[crown] = cc[crown]
    R = np.dstack([np.clip(out, 0, 255), a * 255.0]).astype(np.float32)
    front = sized(340); H2, W2 = front.shape[:2]; al = R[..., 3:] / 255; sm = cv2.resize(R[..., :3] * al, (W2, H2), interpolation=cv2.INTER_AREA) / np.maximum(cv2.resize(al, (W2, H2), interpolation=cv2.INTER_AREA), 1e-3)[..., None]
    sm = np.clip(sm + 0.5 * (sm - cv2.GaussianBlur(sm, (0, 0), 0.9)), 0, 255); back = np.dstack([sm, front[..., 3].astype(np.float32)]).astype(np.uint8)
    front, back = front[:, :162], back[:, :162]   # (twice his sprite's 81)
    cv2.imwrite(os.path.join(HERE, 'cut', 'slagghast-big.png'), front); cv2.imwrite(os.path.join(HERE, 'cut', 'slagghast-back.png'), back); print(front.shape, back.shape)
    if os.environ.get('LOOK'):
        on = lambda i: np.where(i[..., 3:] > 0, i[..., :3], (150, 120, 100)).astype(np.uint8); cv2.imwrite(os.environ['LOOK'], cv2.resize(np.hstack([on(front), on(back)[:, ::-1]]), None, fx=2.6, fy=2.6, interpolation=cv2.INTER_CUBIC))


if __name__ == '__main__': main()
