# tools/sound207/audio.py — shared helpers for Phase 207's sound build: decode with ffmpeg to mono float32,
# find the separate sounds in a recording, and measure them. numpy and ffmpeg only.
import subprocess, numpy as np

SR = 32000

def load(path, sr=SR):
    """Decode any file ffmpeg reads to mono float32 at sr."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def env_db(x, sr=SR, win=0.005):
    n = max(1, int(sr * win)); m = len(x) // n
    if m == 0: return np.array([-120.0])
    r = np.sqrt(np.mean(x[:m * n].reshape(m, n) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(r)

def segments(x, sr=SR, rel_db=-28, gap=0.06, min_len=0.04, tail_db=-48, max_len=2.0):
    """The separate sounds in x: [(start, end)] in samples, loudest first.
    A sound starts where the 5 ms envelope rises within rel_db of the loudest moment, and runs until it falls to
    tail_db below that loudest moment (its tail kept), or max_len; sounds closer than gap merge."""
    e = env_db(x, sr); n = int(sr * 0.005); top = e.max()
    on = e > top + rel_db
    out, i = [], 0
    while i < len(on):
        if not on[i]: i += 1; continue
        j = i
        while j < len(on) and (on[j] or (j + int(gap / 0.005) < len(on) and on[j:j + int(gap / 0.005)].any())): j += 1
        k = j
        while k < len(e) and e[k] > top + tail_db and (k - i) * 0.005 < max_len: k += 1
        s, t = max(0, (i - 1) * n), min(len(x), k * n)
        if (t - s) / sr >= min_len: out.append((s, t))
        i = max(j, k)
    out.sort(key=lambda st: -np.abs(x[st[0]:st[1]]).max())
    return out

def loud(x):
    """RMS in dBFS over the part within 20 dB of the peak (the body of the sound), and the peak in dBFS."""
    pk = np.abs(x).max() + 1e-12
    e = env_db(x); body = e[e > e.max() - 20]
    rms = 20 * np.log10(np.sqrt(np.mean((10 ** (body / 20)) ** 2)) + 1e-12)
    return rms, 20 * np.log10(pk)
