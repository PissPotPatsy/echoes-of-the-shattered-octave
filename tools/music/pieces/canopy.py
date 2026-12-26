"""THE CANOPY — the Grove under the Weeping Canopy (Phase 146; the owner, 7 Dec 2026: "this area needs its own score").
Memory, 741 Hz (F#5). Awe before grief: the eye going up the trunk into the crown. F# Dorian (the raised sixth, D#, is the
light in the crown), 54 bpm, about three minutes.
  A  1-6    a low F# from the roots; the choir comes up like mist; the first crystals, one at a time
  B  7-14   the horn: the tree's theme, rising (F# C# E F#, then A G# F# C#), over harp and slow strings
  C  15-24  strings and choir take the theme an octave up; the crown fills with light
  D  25-32  the names: the choir recites on one pitch, the Grove's litany, under the harp
  E  33-42  the flute alone with the theme, softer; it ends on the 741 note, glass, and one crystal above it
Contrabass, cello, slow strings, harp, French horn, choir aahs, flute, celesta and glockenspiel (the crystals)."""
from lib import *

META = dict(file='canopy', kbps=112, loop=False, wet=0.32, rt60=4.0, fade_out=5.0)


def build():
    S = Score('The Canopy', 54, seed=1146, rubato=0.014, end_rit=0.14)
    D = Scale('F#3', 'dorian')
    cb = S.part('bass', 43, pan=58, base_vel=46, sigma=0.03)
    vc = S.part('cello', 42, pan=40, base_vel=52, sigma=0.02)
    strs = S.part('strings', 49, pan=66, base_vel=40, sigma=0.04)
    harp = S.part('harp', 46, pan=36, base_vel=50, sigma=0.012)
    hn = S.part('horn', 60, pan=50, base_vel=58, sigma=0.02)
    ch = S.part('choir', 52, pan=76, base_vel=44, sigma=0.03)
    ch2 = S.part('choir low', 52, pan=52, base_vel=40, sigma=0.035)
    fl = S.part('flute', 73, pan=70, base_vel=52, sigma=0.015)
    cel = S.part('celesta', 8, pan=90, base_vel=40, sigma=0.008)
    glk = S.part('glass', 9, pan=24, base_vel=36, sigma=0.008)

    # the wheel, two bars a chord: i, IV, VII, i | III, IV, v, i (F# Dorian: F#m, B, E, F#m | A, B, C#m, F#m)
    wheel = [0, 3, 6, 0, 2, 3, 4, 0]
    chords = [Scale('F#3', 'dorian').chord(d, 3) for d in wheel]
    vo = voiced(chords, 50, 70)
    V = lambda b: vo[(b // 2) % 8]
    root = lambda b: D(wheel[(b // 2) % 8]) - 12

    # the crystals: high chord tones let fall one at a time, never two together, at seeded moments
    def glints(t0, t1, every, vel):
        t = t0
        while t < t1:
            b = int(t // 4)
            pcs = sorted(set(p % 12 for p in V(b)))
            p = 84 + pcs[S.rng.randrange(len(pcs))] + (12 if S.rng.random() < 0.3 else 0)
            (cel if S.rng.random() < 0.6 else glk).n(p, t, 3, vel + S.rng.randint(-6, 4), leg=0.0)
            t += every * (0.6 + 0.8 * S.rng.random())

    # A (bars 1-6): the root, the mist, the first crystals
    cb.n(midi('F#1'), 0, 24, 40, leg=0.5); cb.swell(0, 24, 30, 80)
    vc.n(midi('F#2'), 4, 20, 38, leg=0.5); vc.n(midi('C#3'), 8, 16, 34, leg=0.5)
    for b in range(2, 6):
        pad(ch, V(b), b * 4, 4, v=34 + 3 * b)
    ch.swell(8, 24, 20, 90)
    glints(2, 24, 3.5, 34)

    # B (bars 7-14): the horn's theme over harp and strings
    theme1 = '0:2 4:1 6:1 7:3 r:1'
    theme2 = '9:2 8:1 7:1 4:4'
    for k in range(8):
        b = 6 + k; t = b * 4
        pad(strs, V(b), t, 4, v=36 + 2 * k)
        arp(harp, V(b), t, [0, 1, 2, 1, 0, 2, 1, None], step=0.5, v=46, up=12)
        cb.n(root(b) - 12, t, 4, 44, leg=0.3)
    hn.line(24, theme1, D, shape=8, vel=56); hn.line(32, theme2, D, shape=8, vel=58)
    hn.line(40, theme1, D, shape=8, vel=60); hn.line(48, '9:2 10:1 9:1 7:4', D, shape=10, vel=62)
    strs.swell(24, 56, 50, 96, peak=0.75)
    glints(26, 56, 4.5, 36)

    # C (bars 15-24): the theme an octave up in the strings and the choir; the crown fills
    for k in range(10):
        b = 14 + k; t = b * 4
        stagger(strs, V(b) + [V(b)[0] + 12], t, 4, gap=0.1, v=46 + 3 * k, leg=0.4)
        pad(ch2, [p - 12 for p in V(b)[:2]], t, 4, v=40 + 2 * k)
        arp(harp, V(b), t, [0, 2, 1, 2, 0, 2, 1, 2], step=0.5, v=50, up=12)
        cb.n(root(b) - 12, t, 4, 48, leg=0.3)
        vc.n(root(b), t, 4, 50, leg=0.3)
    ch.line(56, theme1, Scale('F#4', 'dorian'), shape=10, vel=56, leg=0.3)
    ch.line(64, theme2, Scale('F#4', 'dorian'), shape=10, vel=58, leg=0.3)
    ch.line(72, '0:2 4:1 6:1 7:2 9:2', Scale('F#4', 'dorian'), shape=12, vel=62, leg=0.3)
    ch.line(80, '10:2 9:1 7:1 9:4 7:4', Scale('F#4', 'dorian'), shape=12, vel=60, leg=0.3)
    hn.line(72, '0:4 4:4', D, vel=50); hn.line(80, '6:4 7:4 r:4', D, vel=48)
    ch.swell(56, 96, 60, 116, peak=0.7); strs.swell(56, 96, 60, 110, peak=0.7)
    glints(58, 96, 2.2, 42)

    # D (bars 25-32): the names, recited on one pitch under the harp
    litany = ['4:.5 4:.5 4:1 3:1 4:1', '4:.5 4:.5 4:.5 4:.5 5:1 4:1', '4:1 3:.5 3:.5 2:1 3:1', '4:.5 4:.5 4:1 3:1 r:1']
    M4 = Scale('F#4', 'minor')
    for k in range(8):
        b = 24 + k; t = b * 4
        ch.line(t, litany[k % 4], M4, shape=3, vel=46 - k, leg=0.0)
        if k % 2 == 0:
            arp(harp, V(b), t, [0, None, 1, None, 2, None, 1, None], step=0.5, v=42, up=12)
        pad(strs, [p - 12 for p in V(b)[:2]], t, 4, v=34)
        cb.n(midi('F#1'), t, 4, 38, leg=0.4)
    ch.ramp(96, 128, 96, 60); strs.ramp(96, 128, 70, 46)
    glints(98, 128, 4.0, 34)

    # E (bars 33-42): the flute alone with the theme; the 741 note, glass, and one crystal above it
    F5 = Scale('F#4', 'dorian')
    fl.line(128, theme1, F5, shape=6, vel=50); fl.line(136, theme2, F5, shape=6, vel=48)
    fl.line(144, '0:2 4:1 6:1 7:4', F5, shape=6, vel=44); fl.line(152, '4:4 7:6', F5, shape=4, vel=40)
    for k in range(9):
        b = 32 + k; t = b * 4
        pad(strs, V(b), t, 4, v=38 - 2 * k)
        if k < 7:
            arp(harp, V(b), t, [0, None, 2, None, 1, None, None, None], step=0.5, v=40 - 2 * k, up=12)
    cb.n(midi('F#1'), 128, 36, 36, leg=0.5); cb.ramp(128, 164, 70, 10)
    strs.ramp(150, 166, 70, 0)
    glk.n(midi('F#5'), 160, 8, 40, leg=0.0)
    cel.n(midi('F#6'), 163, 5, 28, leg=0.0)
    glints(130, 158, 5.0, 30)
    return S, 168
