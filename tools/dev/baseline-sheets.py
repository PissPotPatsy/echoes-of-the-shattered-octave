# python3 tools/dev/baseline-sheets.py <pictures dir> <out dir> tools/dev/cameras.json
# Contact sheets of the baseline cameras: one row per camera, noon, dusk, night and rain across (the polish run, 14 Dec 2026).
import sys, os, json
from PIL import Image, ImageDraw
src, out, cams = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
os.makedirs(out, exist_ok=True); V = ['noon', 'dusk', 'night', 'rain']; W, H, ROWS = 400, 188, 10
for s in range(0, len(cams), ROWS):
    part = cams[s:s + ROWS]; sheet = Image.new('RGB', (W * 4, (H + 16) * len(part)), (16, 14, 12)); d = ImageDraw.Draw(sheet)
    for r, c in enumerate(part):
        for k, v in enumerate(V):
            f = os.path.join(src, c['name'] + '-' + v + '.jpg')
            if os.path.exists(f): sheet.paste(Image.open(f).resize((W, H), Image.BILINEAR), (k * W, r * (H + 16) + 16))
            d.text((k * W + 4, r * (H + 16) + 2), c['name'] + '  ' + v, fill=(230, 220, 200))
    sheet.save(os.path.join(out, 'baseline-%02d.jpg' % (s // ROWS + 1)), quality=82)
print('sheets', (len(cams) + ROWS - 1) // ROWS)
