import sys, numpy as np
from scipy.io import wavfile
db = lambda v: 20 * np.log10(max(v, 1e-9))
for k in ('tune', 'fifth', 'fourth', 'tritone'):
    r, x = wavfile.read(f'{sys.argv[1]}/{k}.wav'); x = x.astype(float) / 32768; m = x[2 * r:8 * r]
    F = np.abs(np.fft.rfft(m * np.hanning(len(m)))) / len(m) * 4; f = np.fft.rfftfreq(len(m), 1 / r); P = []; G = F.copy()
    while len(P) < 8: i = int(np.argmax(G)); P.append((round(float(f[i]), 1), round(db(F[i]), 1))); G[abs(f - f[i]) < 9] = 0
    near = [round(db(F[abs(f - 417 * n) < 5].max()), 1) for n in (1, 2, 3)]; E = lambda a, b: round(10 * np.log10((F[(f >= a) & (f < b)] ** 2).sum() / (F ** 2).sum()), 1)
    print(f'{k:8} rms {db(np.sqrt((m ** 2).mean())):6.1f} dBFS  peak {db(abs(x).max()):5.1f}  notes {P}\n         at 417, 834, 1251: {near}   share under 200 Hz {E(0, 200)} dB, 200-1000 {E(200, 1000)}, over 1000 {E(1000, 22050)}')
