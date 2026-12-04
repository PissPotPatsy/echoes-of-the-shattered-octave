# Phase 132: the title's flight, put together from tools/title/flyover.js's frames.
#   python3 tools/title/compose.py FRAMES_DIR video/flyover
# Each shot's frames in order (shots.json's order), a one-second crossfade between shots, a fade from and to black (so
# the loop closes on black), scaled to 960 by 450 (the view's own 32:15), then encoded twice: VP9 WebM for most
# browsers, H.264 MP4 for the rest. Needs Pillow and ffmpeg.
import glob, json, os, subprocess, sys, tempfile
from PIL import Image
frames_dir, out = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
shots = json.load(open(os.path.join(here, 'shots.json')))
W, H, X, FPS = 960, 450, 30, 30
def load(p): return Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS)
seq = []
for i, s in enumerate(shots):
    fr = [load(p) for p in sorted(glob.glob(os.path.join(frames_dir, s['name'], '*.jpg')))]
    if i and seq:
        tail = seq[-X:]; seq = seq[:-X]
        seq += [Image.blend(tail[k], fr[k], (k + 1) / (X + 1)) for k in range(X)]
        seq += fr[X:]
    else:
        seq += fr
black = Image.new('RGB', (W, H))
for k in range(X):
    seq[k] = Image.blend(black, seq[k], (k + 1) / X); seq[-1 - k] = Image.blend(black, seq[-1 - k], (k + 1) / X)
tmp = tempfile.mkdtemp()
for k, im in enumerate(seq): im.save(os.path.join(tmp, '%05d.png' % k))
src = ['-framerate', str(FPS), '-i', os.path.join(tmp, '%05d.png')]
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y'] + src + ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-pix_fmt', 'yuv420p', '-an', out + '.webm'], check=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y'] + src + ['-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out + '.mp4'], check=True)
print(len(seq), 'frames;', out + '.webm', os.path.getsize(out + '.webm'), 'bytes;', out + '.mp4', os.path.getsize(out + '.mp4'), 'bytes')
