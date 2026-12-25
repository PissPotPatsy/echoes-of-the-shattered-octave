#!/usr/bin/env python3
"""tools/art/foes221/aegis-cloak.py - Phase 224: the red cloth out of the Aegis's right hand, in its five sprites.

  python3 tools/art/foes221/aegis-cloak.py          src/aegis*-before.png -> cut/aegis*.png, and into js/assets.js
                                                    (and cut/aegis_cloak.png: the same cloth over its LEFT hand)
  python3 tools/art/foes221/aegis-cloak.py --dry    the pictures only
then PLAYWRIGHT_MODULE=... node tools/art/bestiary/bake20a.js aegis      its side and back views (img/bestiary20a/aegis.png)

The cloth hung from the fist, beside the leg. Where it only hung in the air it becomes see-through. Where it lay over the fist
the fingers are carried on across from the fingers beside them; where it lay over the calf the other calf's edge is mirrored on.
Size, feet and palette stay as they were, and no colour is added. The same sources give the same bytes.

aegis_cloak is the Aegis once it has taken the cloak from its peg: "the red cloak ... hanging over the fingers of its left hand"
(Book One, l.4846). The cloth is the old painting's, turned about, laid over the clean painting. js/machines222.js says when.
"""
import base64, io, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', '..', '..', 'js', 'assets.js')

# below: the first row where everything left of the cloth's right edge is cloth (above it the fist or hip is among it: only red goes)
# cap:   no cloth at or right of this column, by row [last row, column]
# fill:  [row, first x, last x, dx, shade]: painted from (x + dx, row) of the same picture
# tint:  [x0, y0, x1, y1]: red left on the hip plates there takes the nearest plain metal's colour
# also:  [x0, y0, x1, y1]: more of the cloth, its black fold or a pixel too brown to be told by its red
# mirror: [y0, y1, sum]: a calf pixel at x comes from x' = sum - x
POSES = {
    '': dict(below=92, cap=[[999, 24]], tint=[],
             fill=[[84, 13, 14, -4, 1], [85, 14, 15, -4, 1], [86, 14, 16, -4, 1], [87, 14, 16, -4, 1], [88, 13, 17, -4, 0.85], [89, 13, 16, -4, 0.7], [90, 10, 15, -4, 0.55]],
             mirror=[111, 129, 87]),
    '_w1': dict(below=87, cap=[[999, 27]], tint=[[5, 74, 15, 80], [28, 74, 31, 78]],
                fill=[[79, 16, 16, -4, 1], [80, 16, 17, -4, 1], [81, 16, 18, -4, 1], [82, 16, 18, -4, 0.95], [83, 16, 18, -4, 0.85], [84, 15, 18, -4, 0.75], [85, 15, 17, -4, 0.6], [86, 12, 16, -4, 0.5]], also=[[17, 86, 17, 86]]),
    '_w2': dict(below=80, cap=[[999, 22]], tint=[[15, 66, 19, 76]], fill=[], also=[[18, 80, 19, 90], [20, 80, 20, 82]]),
    '_a1': dict(below=73, cap=[[999, 20]], tint=[], fill=[]),
    '_a2': dict(below=77, cap=[[77, 19], [999, 17]], tint=[[8, 68, 28, 76]], fill=[], also=[[15, 77, 17, 79]]),
}


def red(p):
    return p[3] and p[0] >= 24 and p[0] > 1.9 * max(p[1], p[2], 1)


WIDE = 88             # aegis_cloak's width: the cloth hangs a little past the old edge. The feet stay where they were (cx)
HANG = (87, 1)        # a cloth pixel at (x, y) goes to (87 - x, y + 1)


def clean(im, o, cloth=None):
    src = im.convert('RGBA'); px = src.load(); w, h = src.size
    out = src.copy(); q = out.load()
    cap = lambda y: next(c for last, c in o['cap'] if y <= last)
    tinted = lambda x, y: any(a <= x <= c and b <= y <= d for a, b, c, d in o['tint'])
    top = min([r[0] for r in o['fill']] + [o['below'] - 8])
    gone = set()
    for y in range(top, h):
        reds = [x for x in range(min(w, cap(y))) if red(px[x, y]) and not tinted(x, y)]
        if not reds:
            continue
        gone.update((x, y) for x in (range(reds[-1] + 1) if y >= o['below'] else reds) if px[x, y][3])
    for a, b, c, d in o.get('also', []):
        gone.update((x, y) for x in range(a, c + 1) for y in range(b, d + 1) if px[x, y][3])
    for x, y in gone:
        q[x, y] = (0, 0, 0, 0)
    if cloth is not None:
        cloth.update({(x, y): px[x, y] for x, y in gone})
    # red left lying on the metal: the nearest metal that is not red, the darker one if two are as near
    for a, b, c, d in o['tint']:
        for y in range(b, d + 1):
            for x in range(a, c + 1):
                if not (red(px[x, y]) or (px[x, y][0] > 90 and px[x, y][0] > 1.7 * max(px[x, y][1:3]))):
                    continue
                near = sorted(((i * i + j * j, sum(px[x + i, y + j][:3]), i, j) for i in range(-4, 5) for j in range(-3, 4)
                               if 0 <= x + i < w and px[x + i, y + j][3] and not red(px[x + i, y + j]) and (x + i, y + j) not in gone))
                q[x, y] = px[x + near[0][2], y + near[0][3]]
    for y, x0, x1, dx, shade in o['fill']:
        for x in range(x0, x1 + 1):
            s = q[x + dx, y]
            if (x, y) in gone and s[3]:
                q[x, y] = tuple(int(v * shade) for v in s[:3]) + (255,)
    if 'mirror' in o:
        y0, y1, total = o['mirror']
        for x, y in gone:
            if y0 <= y <= y1 and x >= 20 and px[total - x, y][3]:
                q[x, y] = px[total - x, y]
    # single pixels left sticking out along the cut
    solid = lambda x, y: 0 <= x < w and 0 <= y < h and q[x, y][3] > 0
    for x, y in sorted({(x + i, y + j) for x, y in gone for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))}):
        if solid(x, y) and sum(solid(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))) <= 1:
            q[x, y] = (0, 0, 0, 0)
    return out


def held(im):
    cloth = {}
    body = clean(im, POSES[''], cloth); w, h = body.size
    out = Image.new('RGBA', (WIDE, h), (0, 0, 0, 0)); out.paste(body, (0, 0)); q = out.load()
    for (x, y), p in sorted(cloth.items()):
        if red(p) or y >= 92:                     # the black under the old fist is the fist's, not the cloth's
            k = 0.78 if y < 88 else 0.9 if y < 91 else 1      # the hand's own shade on it, just under the knuckles
            q[HANG[0] - x, y + HANG[1]] = tuple(int(v * k) for v in p[:3]) + (255,)
    return out


def packed(out, like):
    """back to the sprite's own palette, 8 bits, its clear index kept"""
    pal = like.getpalette()[:768]; clear = like.info['transparency']
    if isinstance(clear, bytes):
        clear = clear.index(0)
    used = sorted(set(like.tobytes()) - {clear}); memo = {}
    def near(p):
        if not p[3]:
            return clear
        if p not in memo:
            memo[p] = min(used, key=lambda i: (sum((pal[i * 3 + k] - p[k]) ** 2 for k in range(3)), i))
        return memo[p]
    d = out.tobytes()
    im = Image.frombytes('P', out.size, bytes(near(tuple(d[i:i + 4])) for i in range(0, len(d), 4))); im.putpalette(pal)
    b = io.BytesIO(); im.save(b, 'PNG', transparency=clear, optimize=True)
    return b.getvalue()


def main():
    text = None if '--dry' in sys.argv else open(ASSETS, encoding='utf8').read()
    for pose, o in POSES.items():
        like = Image.open(os.path.join(HERE, 'src', 'aegis%s-before.png' % pose))
        data = packed(clean(like, o), like)
        with open(os.path.join(HERE, 'cut', 'aegis%s.png' % pose), 'wb') as f:
            f.write(data)
        if text is not None:
            text, n = re.subn(r'("aegis%s":")data:image/png;base64,[^"]+' % pose, lambda m: m.group(1) + 'data:image/png;base64,' + base64.b64encode(data).decode(), text)
            assert n == 1, 'aegis%s is in js/assets.js %d times' % (pose, n)
        print('aegis' + pose, like.size, len(data))
    like = Image.open(os.path.join(HERE, 'src', 'aegis-before.png')); data = packed(held(like), like)
    with open(os.path.join(HERE, 'cut', 'aegis_cloak.png'), 'wb') as f:
        f.write(data)
    print('aegis_cloak', (WIDE, 160), len(data))
    if text is not None:
        text = re.sub(r'"aegis_cloak":(?:"[^"]*"|\{[^}]*\}),', '', text)      # a second run puts it in anew
        text, n = re.subn(r'("aegis":"[^"]+",)', lambda m: m.group(1) + '"aegis_cloak":"data:image/png;base64,' + base64.b64encode(data).decode() + '",', text)
        text, k = re.subn(r'("meta":\{)', lambda m: m.group(1) + '"aegis_cloak":{"hs":1,"cx":%.4f},' % (41.5 / WIDE), text)
        assert n == 1 and k == 1, 'aegis_cloak could not be put into js/assets.js (%d, %d)' % (n, k)
        with open(ASSETS, 'w', encoding='utf8', newline='') as f:
            f.write(text)


main()
