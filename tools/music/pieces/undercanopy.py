"""UNDER THE CANOPY — at the trunk's foot, where the Chorister of Memory can be heard through the bark (Phase 146; the owner,
7 Dec 2026: "a separate score for when the player is under the spire"). Memory, 741 Hz. Not awe now: nearness. A god
reciting names it can no longer finish (Vol V §3; Book Four ch. 4: "Low, thin, wavering. Not words, exactly. The shapes
of words. Names."). F# minor with the Phrygian G natural as the ache in it, 42 bpm, about two and a half minutes.
  A  1-6    the drone of the roots: organ pedal and a bowed pad; glass let fall, far apart
  B  7-14   the Chorister: low voices reciting on C#, the shapes of names, small inflections, sometimes the G natural
  C  15-21  a cello lament over the recitation; the harp falls through it
  D  22-26  the names thin; drone and glass; it ends on the 741 note
Church organ (soft, low), bowed pad, choir aahs (low), cello, harp, celesta and the crystal pad's glass."""
from lib import *

META = dict(file='undercanopy', kbps=112, loop=False, wet=0.36, rt60=4.8, fade_out=6.0)


def build():
    S = Score('Under the Canopy', 42, seed=741146, rubato=0.016, end_rit=0.16)
    M = Scale('F#3', 'minor')
    org = S.part('organ', 19, pan=60, base_vel=34, sigma=0.02)
    padp = S.part('bowed pad', 92, pan=70, base_vel=36, sigma=0.03)
    ch = S.part('chorister', 52, pan=56, base_vel=40, sigma=0.03)
    ch2 = S.part('chorister 2', 52, pan=80, base_vel=34, sigma=0.035)
    vc = S.part('cello', 42, pan=38, base_vel=54, sigma=0.02)
    harp = S.part('harp', 46, pan=30, base_vel=44, sigma=0.012)
    cel = S.part('celesta', 8, pan=92, base_vel=32, sigma=0.008)
    gl = S.part('crystal', 98, pan=20, base_vel=30, sigma=0.008)

    def glass(t0, t1, every, vel, notes=('F#5', 'C#6', 'A5', 'F#6', 'E6')):
        t = t0
        while t < t1:
            p = midi(notes[S.rng.randrange(len(notes))])
            (cel if S.rng.random() < 0.55 else gl).n(p, t, 4, vel + S.rng.randint(-5, 3), leg=0.0)
            t += every * (0.6 + 0.8 * S.rng.random())

    # A (1-6): the roots' drone
    org.n(midi('F#1'), 0, 104, 30, leg=0.5); org.n(midi('C#2'), 4, 96, 26, leg=0.5)
    org.swell(0, 24, 30, 84); org.ramp(88, 104, 84, 0)
    for k, ch_ in enumerate([['F#3', 'A3', 'C#4'], ['F#3', 'G3', 'C#4'], ['F#3', 'A3', 'C#4'], ['E3', 'A3', 'C#4']]):
        pad(padp, [midi(n) for n in ch_], 4 + k * 4, 4, v=30 + 2 * k)
    padp.swell(4, 24, 20, 80)
    glass(3, 24, 5.0, 28)

    # B (7-14): the Chorister reciting: repeated notes on C# (the shapes of names), small turns, the G natural now and then
    R = Scale('C#3', 'phryg')   # C# Phrygian: C# D E F# G# A B (the D natural and the G# lean; under F# minor the G is the ache)
    rec = ['0:.5 0:.5 0:1 1:1 0:1', '0:.5 0:.5 0:.5 0:.5 -1:1 0:1', '0:1 1:.5 0:.5 -2:1 0:1', '0:.5 0:.5 0:1 r:2']
    for k in range(8):
        t = 24 + k * 4
        ch.line(t, rec[k % 4], R, shape=3, vel=40 + (k % 3) * 2, leg=0.0)
        if k >= 4:
            ch2.line(t + 2, rec[(k + 2) % 4], Scale('F#2', 'minor'), shape=2, vel=32, leg=0.0)
        chord = [['F#3', 'A3', 'C#4'], ['F#3', 'G3', 'B3'], ['D3', 'F#3', 'A3'], ['E3', 'G#3', 'C#4']][k % 4]
        pad(padp, [midi(n) for n in chord], t, 4, v=34)
    ch.swell(24, 56, 50, 100, peak=0.6)
    glass(26, 56, 6.0, 30)

    # C (15-21): a cello lament over the recitation; the harp falls through it
    vc.line(56, '4:2 3:1 2:1 1:3 r:1', M, shape=8, vel=56)
    vc.line(64, '2:2 1:1 0:1 -1:2 1b:2', M, shape=8, vel=58)
    vc.line(72, '0:2 -1:1 -2:1 -3:4', M, shape=6, vel=54)
    vc.line(80, '0:6 r:2', M, shape=4, vel=48)
    for k in range(7):
        t = 56 + k * 4
        ch.line(t, rec[(k + 1) % 4], R, shape=2, vel=36 - k, leg=0.0)
        arp(harp, [midi('F#3'), midi('A3'), midi('C#4')] if k % 2 == 0 else [midi('D3'), midi('F#3'), midi('A3')], t,
            [5, 4, 3, 2, 1, 0, None, None], step=0.5, v=40, up=12)
        pad(padp, [midi('F#3'), midi('C#4')], t, 4, v=32)
    glass(58, 84, 5.0, 30)

    # D (22-26): the names thin; drone and glass; the 741 note
    for k, t in enumerate([84, 88, 92]):
        ch.line(t, ['0:.5 0:.5 0:1 r:2', '0:1 r:3', '0:2 r:2'][k], R, vel=30 - 4 * k, leg=0.0)
    padp.ramp(84, 104, 70, 0)
    gl.n(midi('F#5'), 96, 8, 34, leg=0.0)
    cel.n(midi('F#5'), 98, 6, 26, leg=0.0)
    return S, 104
