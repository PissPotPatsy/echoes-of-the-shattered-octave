# tools/sound209/build.py — Phase 209: the harbour's gulls and water, and the falls and lines of js/rigging12.js.
# Cuts single takes from CC0 packs under /home/claude/refs (the same cutter as Phase 207: high-passed, faded, levelled)
# into sfx/foley/<group>-NN.mp3, and writes js/foley209-clips.js and tools/sound209/sources.json.
#   python3 tools/sound209/build.py          (from the repo root)
import json, os, sys, glob
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'sound207'))
from build import takes_of, finish, encode, highpass, SR          # Phase 207's cutter
from audio import load
import build as _b207
_b207.FADE.update({'bellows': (0.25, 0.3), 'anvil': (0.002, 0.2), 'quench': (0.005, 0.4), 'brew': (0.15, 0.3), 'pour': (0.05, 0.3), 'line': (0.01, 0.2)})
from scipy.signal import butter, sosfilt
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
X = '/home/claude/refs/sfx/x'
OUT = os.path.join(ROOT, 'sfx', 'foley')
GULL = f'{X}/world/solo-seagull-sound-effects'
BFH = f'{X}/combat/75-cc0-breaking-falling-hit-sfx'
MW = f'{X}/foley/100-cc0-metal-and-wood-sfx'
ROPE = f'{X}/foley/bsb-rope'      # BigSoundBank (Joseph Sardin), CC0
FORGE = f'{X}/foley/bsb-forge'

# group: [(glob, takes per file, longest take in s)], level dBFS RMS
SPEC = {
    # the harbour's gulls: their calls, not their cries of pain (Hit, Death)
    'gull':        ([(f'{GULL}/Seagull_20Ambient_20[1-7].wav', 2, 1.2), (f'{GULL}/Seagull_20Big_20Ambient*.wav', 2, 1.4)], -20),
    # water against the Mole and the jetties
    'lap':         ([(f'{X}/world/water-waves/wave_0[1-4]_*.flac', 0, 2.6)], -24),
    # js/rigging12.js: a chain parts; a crash of iron (a chandelier down); timber groans; timber falling
    'chain_snap':  ([(f'{BFH}/bfh1_metal_hit_0[124].ogg', 0, 0.6), (f'{MW}/metal_hit_0[123].ogg', 0, 0.6)], -18),
    'iron_crash':  ([(f'{BFH}/bfh1_metal_falling_0[1-5].ogg', 0, 1.6)], -18),
    'timber_groan': ([(f'{X}/combat/35-wooden-crackshitsdestructions/wood_impact/crack0[1-6].mp3.flac', 0, 0.8), (f'{MW}/wood_cracking_0[24].ogg', 0, 0.9)], -20),
    'timber_fall': ([(f'{BFH}/bfh1_wood_falling_0[12].ogg', 0, 1.6), (f'{MW}/wood_falling_0[1-4].ogg', 0, 1.4)], -18),
    # a grapnel's line drawn taut ("a line sings"): a rope creaking under load (Phase 211: the owner asked for a rope
    # recording, 22 Dec; Joseph Sardin's ropes, BigSoundBank, CC0)
    'line':        ([(f'{ROPE}/3420.mp3', 0, 1.1), (f'{ROPE}/3421.mp3', 0, 1.8)] + [(f'{ROPE}/0554.mp3', f'at:{a}:{n}', n) for a, n in ((5.2, 2.5), (12.15, 1.5), (14.21, 1.7), (21.36, 1.5))], -22),
    # you land from the haul; you shove a foe off the bank: a body's weight on boards
    'thud':        ([(f'{X}/combat/12-wet-towel-hittingfallingpunching-floor-sounds/wet_towel_on_floor/wet_towel_on_floor-0[1-6].flac', 0, 0.5)], -20),
    'splash':      ([(f'{X}/world/40-cc0-water-splash-slime-sfx/splash_{n}.ogg', 0, 1.2) for n in ('01', '02', '04', '07', '09', '11')], -20),
    # a chandelier's chain creaking where nobody touches it; old timber ticking
    'chain_creak': ([(f'{X}/foley/chain-winch-sounds/winch - Marker #[2-6].wav', 0, 0.9)], -26),
    'timber_tick': ([(f'{MW}/wood_squeak_0[12].ogg', 0, 0.9)], -26),
    # (Phase 211) the forge at Jabez's anvil and at your own hearth (js/forge211.js). The anvil: three to five blows of a
    # smith's hammer and the ring after them (Joseph Sardin's Anvil #1 and #2, BigSoundBank, CC0)
    'anvil':       ([(f'{FORGE}/3589.mp3', f'at:{a}:{n}', n) for a, n in ((0.1, 3.45), (13.0, 2.75), (23.2, 2.5))] + [(f'{FORGE}/3590.mp3', f'at:{a}:{n}', n) for a, n in ((1.15, 3.1), (14.45, 3.5))], -18),
    # hot iron into water (Quenching, cooling, BigSoundBank, CC0)
    'quench':      ([(f'{FORGE}/q169{k}.mp3', 0, 2.2) for k in (4, 5, 6)], -24),
    # the bellows: a breath of air into the coals, low-passed [PROPOSED: air bursts standing in for leather bellows]
    'bellows':     ([(f'{X}/foley/100-cc0-sfx-2/sfx100v2_air_01.ogg', 'at:0:1.4', 1.4, 1100), (f'{X}/foley/100-cc0-sfx-2/sfx100v2_air_02.ogg', 'at:0:1.0', 1.0, 1100)], -26),
    # a whetstone along the blade
    'whet':        ([(f'{X}/combat/fantasy-sound-effects-tinysized-sfx/sfx-cc0/metal-knife-scrape-0{k}.wav', 0, 1.2) for k in (1, 2, 3)], -24),
    # brewing: the pot bubbling, then poured
    'brew':        ([(f'{X}/world/swamp-environment-audio/bubbling_{k}.ogg', 'window:1.8', 1.8) for k in (1, 2, 3)], -26),
    'pour':        ([(f'{X}/combat/fantasy-sound-effects-tinysized-sfx/sfx-cc0/water-pour-01.wav', 0, 2.0)], -24),
}

def main():
    for f in glob.glob(OUT + '/*.mp3'): os.remove(f)
    os.makedirs(OUT, exist_ok=True)
    clips, sources = {}, {}
    for grp, (specs, lvl) in SPEC.items():
        n = 0
        for spec in specs:
            pat, k, maxs = spec[:3]; lp = spec[3] if len(spec) > 3 else 0
            for src in sorted(glob.glob(pat)):
                if isinstance(k, str) and k.startswith('at:'):
                    a0, ln = (float(v) for v in k.split(":")[1:]); x = highpass(load(src), 90)
                    takes = [x[int(a0 * SR):int((a0 + ln) * SR)].copy()]
                else: takes = takes_of(src, k, maxs, grp)
                for y in takes:
                    if lp: y = sosfilt(butter(2, lp, 'lowpass', fs=SR, output='sos'), y).astype(np.float32)
                    if len(y) < int(0.05 * SR): continue
                    y = finish(y.copy(), lvl, grp)
                    n += 1; rel = f'sfx/foley/{grp}-{n:02d}.mp3'
                    encode(y, os.path.join(ROOT, rel))
                    clips.setdefault(grp, []).append(rel); sources[rel] = src.replace('/home/claude/refs/', '')
        print(f'{grp:13s} {n}')
    js = ('// GENERATED by tools/sound209/build.py: the harbour\'s gulls and water, and the falls and lines of the rigging\n'
          '// (Phase 209). Do not edit by hand. Sources: tools/sound209/sources.json; ASSETS.md, "Foley".\n'
          'const FOLEY209_CLIPS = ' + json.dumps(clips, separators=(',', ':')) + ';\n'
          "if (typeof module !== 'undefined') module.exports = FOLEY209_CLIPS;\n")
    open(os.path.join(ROOT, 'js', 'foley209-clips.js'), 'w').write(js)
    json.dump(sources, open(os.path.join(os.path.dirname(__file__), 'sources.json'), 'w'), indent=1, sort_keys=True)

if __name__ == '__main__':
    main()
