# tools/sound208/build.py — Phase 208: the background sounds.
# Cuts the beds (long sounds that run under a place: wind, rain, a river, a fire, crickets, a cave's drip) and the
# single bird calls from CC0 recordings unpacked under /home/claude/refs, into sfx/amb/*.mp3, and writes
# js/ambience208-clips.js (what there is, how long, and each bird call's pitch) and tools/sound208/sources.json.
#
# A bed is not cut as a seamless loop. js/ambience208.js chains each bed's takes end to end with a short
# equal-power crossfade, so no MP3 encoder padding can ever be heard at a seam: each take only needs soft ends.
# The steadiest stretch of each source is taken (the least change in level from half second to half second), so a
# bed never carries a sudden event (a shout, a car, a gust) round and round.
#
# Bird calls: every separate call in the bird recordings, 0.12 to 0.9 s, whose sound has a clear pitch (one peak
# well above the rest of the spectrum). Its pitch is stored, so in the Reach the game can retune each call onto the
# realm's note ("Birdsong here is in tune", Vol II l.18).
#
#   python3 tools/sound208/build.py          (run from the repo root)
import json, os, subprocess, sys, glob, hashlib
import numpy as np
from scipy.signal import butter, sosfilt, iirnotch, lfilter
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'sound207'))
from audio import load, segments, SR

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
W = '/home/claude/refs/sfx/x/world'
YORGEN = glob.glob(W + '/cc0-nature-rain-water-ambiences-*/AustralWaves*')[0]

OUT = os.path.join(ROOT, 'sfx', 'amb')

# bed: (source, seconds per take, takes, high-pass Hz, level dBFS RMS)
BEDS = {
    'wind':    (f'{W}/wind1/wind2.wav', 9, 2, 60, -24),             # a steady breeze, outdoors (follows the weather's wind)
    # (review, 21 Dec) the two takes from two recordings: one file's takes shared material
    'rain':    ([f'{W}/rain-loopable/1.ogg', f'{W}/rain-loopable/3.ogg'], 9, 2, 120, -22),   # rain outdoors; under a roof through a low-pass
    'river':   (f'{YORGEN}/02_River_High_Flow.mp3', 9, 2, 80, -24),     # running water, from the nearest channel
    'sea':     (f'{YORGEN}/05_Ocean_Surf_Chuburna.mp3', 10, 2, 60, -24),  # the Rust Coast's surf
    # (review) the fireplace loop repeats itself inside its 29 s, so its takes shared a stretch: yorgen's fire instead
    'fire':    (f'{YORGEN}/07_Fire_After_Rain_Forest.mp3', 8, 2, 120, -33),   # a hearth, a campfire, a brazier
    'crickets': (f'{W}/crickets-ambient-noise-loopable/crickets_1.mp3', 5, 2, 1200, -26),   # a Harvestmonth night outdoors
    # (review) yorgen's autumn forest carries a steady low band like distant traffic: pauliuw's forest birds instead
    'woods':   (f'{W}/forest-bird-sounds/Forest Birds/Raw/Forest 4.wav', 10, 2, 150, -26),  # a wood by day: its birds
    'drip':    (f'{W}/dripping-water-loop/atmosbasement.mp3_.flac', 9, 2, 120, -39),   # water dripping under stone (its drips peak high: levelled lower, so both takes meet the level)
    'deep':    (f'{W}/loopable-dungeon-ambience/dungeon_ambient_1_0.ogg', 10, 2, 40, -26),  # the air of a cave, a crypt, a vault
}
# (review) the dungeon ambience carries steady designed tones (about 109, 219, 276, 525 and 588 Hz): a drone is a lore
# sound (Phase 138), so every steady narrow peak is found and notched out, and only the air is kept
DETONE = {'deep'}

def detone(x, passes=4, over=6.0):
    """Notch every steady tone between 60 Hz and 2 kHz that stands over its neighbourhood by more than `over` dB."""
    from scipy.signal import welch
    from scipy.ndimage import median_filter
    for _ in range(passes):
        f, P = welch(x, SR, nperseg=1 << 15); D = 10 * np.log10(P + 1e-20); ex = D - median_filter(D, size=41)
        band = (f > 60) & (f < 2000); peaks = [i for i in np.argsort(-(ex * band))[:12] if band[i] and ex[i] > over]
        if not peaks: break
        done = []
        for i in peaks:
            if any(abs(f[i] - d) < 6 for d in done): continue
            b, a = iirnotch(f[i], 10, fs=SR); x = lfilter(b, a, x).astype(np.float32); done.append(f[i])
    return x
# where the bird calls come from (all CC0)
CALLS = [
    f'{W}/bird-chirping-sounds/birdchirping071414.wav',
    f'{W}/ambient-bird-sounds/birds-isaiah658_0.ogg',
    f'{W}/birdcricketfrog-and-mosquito-sounds/birdsCrickets/bird.wav',
    f'{W}/birdcricketfrog-and-mosquito-sounds/birdsCrickets/bird2.wav',
] + [f'{W}/forest-bird-sounds/Forest Birds/Forest Birds {n}.wav' for n in (2, 4, 5, 7, 8, 9)]
CALL_LEVEL = -20      # each call's body, dBFS RMS (js/ambience208.js sets how loud the calls play)

def hp(x, hz): return sosfilt(butter(2, hz, 'highpass', fs=SR, output='sos'), x).astype(np.float32)

def steadiest(x, secs, n):
    """n non-overlapping windows of secs, the steadiest first (least spread of 0.5 s levels)."""
    w, hop = int(secs * SR), SR // 2
    lv = np.array([20 * np.log10(np.sqrt(np.mean(x[i:i + hop] ** 2)) + 1e-9) for i in range(0, len(x) - hop, hop)])
    k = int(secs * 2)
    cands = []
    for s in range(0, len(lv) - k):
        seg = lv[s:s + k]
        if seg.min() < -70: continue            # silence or a gap in the recording
        cands.append((np.std(seg) + 0.15 * (seg.max() - np.median(seg)), s))
    cands.sort()
    out = []
    for _, s in cands:
        a = s * hop
        if all(abs(a - b) >= w for b in out): out.append(a)
        if len(out) == n: break
    return [x[a:a + w] for a in out]

def soften(y, fade=0.05):
    f = int(fade * SR); r = np.linspace(0, 1, f, dtype=np.float32)
    y = y.copy(); y[:f] *= np.sqrt(r); y[-f:] *= np.sqrt(r[::-1]); return y

def level(y, db):
    rms = np.sqrt(np.mean(y ** 2)) + 1e-12; y = y * (10 ** (db / 20) / rms)
    pk = np.abs(y).max()
    return y * (0.89 / pk) if pk > 0.89 else y

def pitch(y, second_db=None):
    """The call's pitch: the strongest peak between 1 and 8 kHz, and how clearly it stands out (peak / median).
    With second_db, None when another peak (more than 150 Hz away) comes within second_db of it: no single pitch."""
    Y = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 15)); f = np.fft.rfftfreq(1 << 15, 1 / SR)
    band = (f > 1000) & (f < 8000); i = np.argmax(Y * band)
    if second_db is not None:
        other = band & (np.abs(f - f[i]) > 150)
        if 20 * np.log10(Y[i] / (Y[other].max() + 1e-12)) < second_db: return None, 0.0
    return float(f[i]), float(Y[i] / (np.median(Y[band]) + 1e-12))

def enc(y, path, kbps):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pcm = (np.clip(y, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', path],
                   input=pcm, check=True)

def main():
    for f in glob.glob(OUT + '/*.mp3'): os.remove(f)
    clips, sources = {'beds': {}, 'calls': []}, {}
    for name, (src, secs, n, hz, db) in BEDS.items():
        srcs = src if isinstance(src, list) else [src]
        takes = []
        for j, sp in enumerate(srcs):
            x = hp(load(sp), hz)
            if name in DETONE: x = detone(x)
            takes += [(t, sp) for t in steadiest(x, secs, n if len(srcs) == 1 else 1)]
        for i, (y, src) in enumerate(takes):
            rel = f'sfx/amb/{name}-{i + 1:02d}.mp3'
            enc(level(soften(y), db), os.path.join(ROOT, rel), 48)
            clips['beds'].setdefault(name, []).append(rel); sources[rel] = src.replace('/home/claude/refs/', '')
        print(f'{name:9s} {len(clips["beds"][name])} takes of {secs} s')
    kept, n = [], 0
    for src in CALLS:
        x = hp(load(src), 900)
        for s, t in sorted(segments(x, rel_db=-24, gap=0.05, min_len=0.12, tail_db=-40, max_len=0.9)):
            y = x[s:t]
            if len(y) < 0.12 * SR: continue
            hz, clear = pitch(y, 6)
            if hz is None or clear < 25: continue        # no single clear pitch: a rustle, a knock, or two notes at once
            # no near-twins: a call too like one already kept (normalised cross-correlation over 0.5) is left
            def twin(a, b):
                m = min(len(a), len(b)); a, b = a[:m] - a[:m].mean(), b[:m] - b[:m].mean()
                c = np.correlate(a, b, 'full').max() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-12); return c > 0.5
            if any(twin(y, k) for k in kept): continue
            kept.append(y); n += 1
            rel = f'sfx/amb/call-{n:02d}.mp3'
            fo = min(int(0.04 * SR), len(y) // 3); y = y.copy(); y[-fo:] *= np.linspace(1, 0, fo)
            y[:64] *= np.linspace(0, 1, 64)
            enc(level(y, CALL_LEVEL), os.path.join(ROOT, rel), 48)
            hz2, _ = pitch(load(os.path.join(ROOT, rel)))       # the pitch as the game will hear it, from the encoded file
            clips['calls'].append({'f': rel, 'hz': round(hz2, 1), 's': round(len(y) / SR, 3)})
            sources[rel] = src.replace('/home/claude/refs/', '')
            if n >= 24: break
        if n >= 24: break
    print('calls', n)
    # Phase 207's bird takes (the hedge's single chirps): their pitch too, so they sing in tune in the Reach as well
    clips['tuned'] = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'sfx', 'bird', '*.mp3'))):
        hz, clear = pitch(load(f))
        if clear >= 12: clips['tuned']['sfx/bird/' + os.path.basename(f)] = round(hz, 1)
    print('tuned', len(clips['tuned']))
    js = ('// GENERATED by tools/sound208/build.py: the background sounds (Phase 208). Do not edit by hand.\n'
          '// beds: a place\'s long sounds, each a few takes the game chains end to end; calls: single bird calls with\n'
          '// their pitch in Hz, so the Reach can sing them in tune. Sources: tools/sound208/sources.json; ASSETS.md.\n'
          'const AMBIENCE208_CLIPS = ' + json.dumps(clips, separators=(',', ':')) + ';\n'
          "if (typeof module !== 'undefined') module.exports = AMBIENCE208_CLIPS;\n")
    open(os.path.join(ROOT, 'js', 'ambience208-clips.js'), 'w').write(js)
    json.dump(sources, open(os.path.join(os.path.dirname(__file__), 'sources.json'), 'w'), indent=1, sort_keys=True)

if __name__ == '__main__':
    main()
