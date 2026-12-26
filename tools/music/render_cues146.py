"""Render Phase 146's two cues into music/ (the recorded score's own folder): music/canopy.mp3 (the Grove under the
Weeping Canopy) and music/undercanopy.mp3 (the trunk's foot). python3 render_cues146.py [canopy|undercanopy ...]
Needs fluidsynth and /usr/share/sounds/sf2/FluidR3_GM.sf2 (as render_all.py)."""
import importlib, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pieces'))
from lib import render, encode, HERE
OUT = os.path.abspath(os.path.join(HERE, '..', '..', 'music'))
for nm in sys.argv[1:] or ['canopy', 'undercanopy']:
    t0 = time.time()
    mod = importlib.import_module(nm)
    S, beats = mod.build(); meta = mod.META
    wav = render(S, beats, meta['file'], wet=meta.get('wet', 0.22), rt60=meta.get('rt60', 2.8), loop=False,
                 fade_out=meta.get('fade_out', 0.0), gain_db=meta.get('gain_db', 0.0), shelf_hi=meta.get('shelf_hi', -1.5),
                 comp=meta.get('comp', True), lo_cut=meta.get('lo_cut', 28))
    encode(wav, os.path.join(OUT, meta['file'] + '.mp3'), meta.get('kbps', 112))
    print('rendered', meta['file'], '%.1fs' % (time.time() - t0), flush=True)
