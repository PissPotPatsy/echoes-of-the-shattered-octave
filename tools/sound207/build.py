#!/usr/bin/env python3
# tools/sound207/build.py — Phase 207: the recorded sounds. Cuts each source recording into single takes, trims and
# fades them, levels each take to its key's loudness, encodes mono MP3 (32 kHz, 56 kbps) into sfx/<key>/, and writes
# js/sound207-clips.js, the table js/sound207.js plays from.
#
#   python3 tools/sound207/build.py            (sources under $SOUND207_REFS, default /home/claude/refs)
#
# Every source is CC0 (OpenGameArt; each pack's page and author are in ASSETS.md, "Recorded sounds"). The owner's
# GDC, VADI and HorrorSound files are held back: the Sonniss GDC licence bars supplying the sound files themselves
# without its written permission, and this game's repository is public (the decision of 21 Dec 2026, recorded in
# story/Game Layer/Phase 207). The raw sources are not in the repository; this file names each one.
import os, sys, json, subprocess, glob, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from audio import load, segments, loud, SR

REFS = os.environ.get('SOUND207_REFS', '/home/claude/refs')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'sfx')
X = 'sfx/x'          # the unpacked OpenGameArt packs, under REFS
K = 'oga/x/RPGsounds_Kenney/OGG'

# key -> group -> list of (source glob under REFS, how many takes, max seconds a take)
#   takes 0: the whole file is one take (its silent ends trimmed)
SPEC = {
  'step': {
    'stone': [(f'{X}/steps/fantozzis-footsteps-grasssand-stone/**/Fantozzi-Stone*.flac', 0, 0.4), (f'{X}/steps/different-steps-on-wood-stone-leaves-gravel-and-mud/stone01.ogg', 0, 0.35)],
    'grass': [(f'{X}/steps/different-steps-on-wood-stone-leaves-gravel-and-mud/leaves0*.ogg', 0, 0.45), (f'{X}/steps/different-steps-on-wood-stone-leaves-gravel-and-mud/mud02.ogg', 0, 0.3),
              (f'{X}/steps/fantozzis-footsteps-grasssand-stone/**/Fantozzi-Sand[LR]1.flac', 0, 0.4)],
    'wood':  [(f'{X}/steps/different-steps-on-wood-stone-leaves-gravel-and-mud/wood0*.ogg', 0, 0.3)],
    'water': [(f'{X}/steps/water-splash-and-sand-footsteps/splash*_0.wav', 1, 0.6)],
  },
  'swing': {
    'light': [(f'{X}/combat/medieval-sound-effects-weapon-textures/{n} Swing.wav', 4, 0.35) for n in ('Dagger', 'Katana', 'Seax')],
    'heavy': [(f'{X}/combat/medieval-sound-effects-weapon-textures/Axe Swing.wav', 4, 0.45), (f'{X}/combat/medieval-sound-effects-weapon-textures/Spear Swing.wav', 3, 0.5)],
  },
  'hit': {
    # blade on armour (a Legionnaire's plate, a golem's iron): steel on steel
    'blade_metal': [(f'{X}/combat/medieval-sound-effects-weapon-impacts/{n} Norse Sword Blade on Blade.wav', 2, 0.45) for n in ('Axe', 'Dagger', 'Sabre', 'Seax', 'Spear')],
    # blunt on armour: a mace on steel
    'blunt_metal': [(f'{X}/combat/medieval-sound-effects-weapon-impacts/Mace {n} Blade.wav', 2, 0.45) for n in ('Dagger', 'Katana', 'Norse Sword', 'Sabre', 'Seax')]
                   + [(f'{X}/combat/impact/**/qubodupImpactMetal.flac', 0, 0.4)],
    # blade, bolt or shot into a body
    'blade_flesh': [(f'{X}/combat/8-wet-squish-slurp-impacts/**/impactsplat0*.flac', 1, 0.45), (f'{X}/combat/impact/**/qubodupImpactMeat0*.flac', 0, 0.45)],
    # fist, haft or mace on a body
    'blunt_flesh': [(f'{X}/combat/punch/**/qubodupPunch0*.flac', 0, 0.4), (f'{X}/combat/37-hitspunches/**/hit0[1-9].mp3.flac', 1, 0.45)],
  },
  'hurt':    {'body': [(f'{X}/combat/37-hitspunches/**/hit1[0-8].mp3.flac', 1, 0.45)]},
  'bow':     {'crossbow': [(f'{X}/combat/medieval-sound-effects-weapon-textures/Crossbow Shoot.wav', 4, 0.5)]},
  'door':    {'open': [(f'{X}/foley/door-open-door-close-set/**/qubodup-DoorOpen0*.flac', 0, 1.2)]},
  'creak':   {'wood': [(f'{K}/creak[1-3].ogg', 0, 1.0)]},
  'pickup':  {'pack': [(f'{K}/cloth[1-4].ogg', 0, 0.5), (f'{K}/handleSmallLeather*.ogg', 0, 0.5), (f'{K}/beltHandle[12].ogg', 0, 0.5)]},
  'ui':      {'click': [(f'{X}/ui/51-ui-sound-effects-buttons-switches-and-clicks/**/click[1-5].wav', 0, 0.2), (f'{X}/ui/interface-sounds/**/click_001.ogg', 0, 0.2)]},
  'shatter': {'glass': [(f'{X}/combat/75-cc0-breaking-falling-hit-sfx/**/bfh1_glass_breaking_0[1-6].ogg', 0, 1.2)]},
  'rat':     {'squeak': [(f'{X}/creatures/squeaky-rat/**/qubodupSqueakyRat*.flac', 0, 0.6)]},
  'bird':    {'chirp': [(f'{X}/world/bird-chirping-sounds/birdchirping071414.wav', 6, 0.6), (f'{X}/world/ambient-bird-sounds/birds-isaiah658_0.ogg', 4, 0.7)]},
  'thunder': {'clap': [(f'{X}/world/rain-long-thunder/rain-thunder.ogg', 'window:4.5', 4.5)]},
  'rain':    {'gust': [(f'{X}/world/rain-loopable/1.ogg', 'window:1.6', 1.6), (f'{X}/world/rain-loopable/3.ogg', 'window:1.6', 1.6)]},
}
# each key's loudness, the body's RMS in dBFS (the takes of one key are levelled alike; js/sound207.js sets the
# key's place in the mix against the synthesized sound it replaces)
LEVEL = {'step': -24, 'swing': -22, 'hit': -18, 'hurt': -19, 'bow': -20, 'door': -22, 'creak': -24, 'pickup': -24,
         'ui': -26, 'shatter': -21, 'rat': -24, 'bird': -26, 'thunder': -17, 'rain': -26}

def takes_of(path, n, maxs):
    x = load(path)
    if isinstance(n, str) and n.startswith('window:'):
        w = int(float(n.split(':')[1]) * SR); hop = SR // 20
        if len(x) <= w: return [x]
        e = np.convolve(x ** 2, np.ones(hop) / hop, mode='same')
        best = max(range(0, len(x) - w, hop), key=lambda s: e[s:s + w].sum())
        return [x[best:best + w]]
    if n == 0:
        segs = segments(x, max_len=maxs)
        if not segs: return []
        s, t = min(a for a, b in segs), max(b for a, b in segs)
        return [x[s:min(t, s + int(maxs * SR))]]
    return [x[s:min(t, s + int(maxs * SR))] for s, t in segments(x, max_len=maxs)[:n]]

def finish(y, level):
    y = y - y.mean()
    fi, fo = int(0.002 * SR), min(int(0.03 * SR), len(y) // 3)
    y[:fi] *= np.linspace(0, 1, fi); y[-fo:] *= np.linspace(1, 0, fo)
    rms, pk = loud(y)
    g = 10 ** ((level - rms) / 20)
    g = min(g, 10 ** ((-1 - pk) / 20))          # never past -1 dBFS
    return (y * g).astype(np.float32)

def encode(y, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', '56k', '-ar', str(SR), '-ac', '1', '-write_xing', '1', '-map_metadata', '-1', path],
                   input=y.tobytes(), check=True)

def main():
    table, sources, total = {}, {}, 0
    for f in glob.glob(os.path.join(OUT, '*', '*.mp3')): os.remove(f)
    for key, groups in SPEC.items():
        table[key] = {}
        for grp, specs in groups.items():
            files = []
            for pat, n, maxs in specs:
                hits = sorted(p for p in glob.glob(os.path.join(REFS, pat), recursive=True) if not os.path.basename(p).startswith('._'))
                if not hits: sys.exit('no source for ' + key + '/' + grp + ': ' + pat)
                for src in hits:
                    for y in takes_of(src, n, maxs):
                        if len(y) < int(0.012 * SR): continue
                        y = finish(y.copy(), LEVEL[key])
                        name = f'{grp}-{len(files) + 1:02d}.mp3'
                        rel = f'sfx/{key}/{name}'
                        encode(y, os.path.join(ROOT, rel))
                        files.append(rel); sources[rel] = os.path.relpath(src, REFS)
                        total += os.path.getsize(os.path.join(ROOT, rel))
            table[key][grp] = files
            print(f'{key:8s} {grp:12s} {len(files):3d} takes')
    js = ("// js/sound207-clips.js — written by tools/sound207/build.py (Phase 207); do not edit by hand.\n"
          "// key -> group -> the recorded takes (sfx/<key>/*.mp3, mono 32 kHz). Their sources: tools/sound207/sources.json.\n"
          "'use strict';\nconst SOUND207_CLIPS = " + json.dumps(table, indent=1) + ";\n"
          "if (typeof module !== 'undefined' && module.exports) module.exports = SOUND207_CLIPS;\n")
    open(os.path.join(ROOT, 'js', 'sound207-clips.js'), 'w').write(js)
    json.dump(sources, open(os.path.join(os.path.dirname(__file__), 'sources.json'), 'w'), indent=1, sort_keys=True)
    print(f'{sum(len(g) for t in table.values() for g in t.values())} takes, {total / 1024:.0f} KB')

if __name__ == '__main__':
    main()
