// clips221.js — the batch move tool (Phase 221): turns recorded or hand-made clips into the painted figures' own pose
// numbers, many at a time, for js/moves221.js.
//   node tools/anim/clips221.js [--refs /home/claude/refs/anim] [--list]     writes js/clips221.js
// The clips are Quaternius's Universal Animation Library 1 and 2 (Standard), CC0 (ASSETS.md); the .glb files are not kept in
// the repo. A clip is sampled at a few even moments. Each becomes one short row of whole numbers:
//   lean, sway, twC (the chest's turn on the hips), turn (the whole body's), headPitch   (hundredths of a radian; sway in tenths of a unit)
//   legL a, k, f   legR a, k, f                                     (hundredths of a radian)
//   right hand from its shoulder x, y, z   left hand x, y, z         (hundredths of that arm's length)
//   right elbow's pole x, y, z   left x, y, z                        (hundredths)
//   what the right fist grips: its direction x, y, z                 (hundredths)
//   fwd                                                              (tenths of a unit, from the clip's first moment)
// Arms are kept as shares of an arm's length, so a figure with short painted arms makes the same move with its own.
// To add a move: add a row to CLIPS and run it again.
'use strict';
const fs = require('fs'), path = require('path');
const A = require('./glbanim.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const REFS = arg('--refs', '/home/claude/refs/anim');
const FILES = {
  1: 'quat/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb',
  2: 'new/universal_animation_library_2standard/Universal Animation Library 2 [Standard]/Unreal-Godot/UAL2_Standard.glb',
};
// name: [library, clip, moments, from (share of the clip), to]
const CLIPS = {
  cutA: [2, 'Sword_Regular_A', 8, 0, 1], cutARec: [2, 'Sword_Regular_A_Rec', 7, 0, 1],
  cutB: [2, 'Sword_Regular_B', 8, 0, 1], cutBRec: [2, 'Sword_Regular_B_Rec', 7, 0, 1],
  cutC: [2, 'Sword_Regular_C', 16, 0, 1],
  chop: [2, 'TreeChopping_Loop', 14, 0, 1],
  throwOver: [2, 'OverhandThrow', 16, 0, 1],
  block: [2, 'Sword_Block', 10, 0, 1],
  lantern: [2, 'Idle_Lantern_Loop', 6, 0, 1],
  reap: [2, 'Farm_Harvest', 16, 0, 1],
  knock: [2, 'Hit_Knockback', 8, 0, 1],
  shove: [2, 'Shield_OneShot', 10, 0, 1],
  hook: [2, 'Melee_Hook', 7, 0, 1], hookRec: [2, 'Melee_Hook_Rec', 6, 0, 1],
  no: [2, 'Idle_No_Loop', 8, 0, 1],
  swordAtk: [1, 'Sword_Attack', 14, 0, 1], swordIdle: [1, 'Sword_Idle', 6, 0, 1],
  fixKneel: [1, 'Fixing_Kneeling', 14, 0, 1],
  hitChest: [1, 'Hit_Chest', 5, 0, 1], hitHead: [1, 'Hit_Head', 5, 0, 1],
  die: [1, 'Death01', 14, 0, 1],
  push: [1, 'Push_Loop', 8, 0, 1],
  pickUp: [1, 'PickUp_Table', 8, 0, 1],
  crouchIdle: [1, 'Crouch_Idle_Loop', 6, 0, 1],
  reload: [1, 'Pistol_Reload', 12, 0, 1],
  interact: [1, 'Interact', 12, 0, 1],
};
const cache = {};
const lib = (n) => cache[n] || (cache[n] = (() => { const g = A.load(path.join(REFS, FILES[n])); return { g, sk: A.skeleton(g) }; })());
// the file's space (x his left, y up, z forward) to the figures' (x his left, y forward, z up)
const F3 = (p) => [p[0], p[2], p[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a) => Math.hypot(...a), nrm = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), H = (v) => Math.round(v * 100);
function row(P, P0, unit) {
  const w = (n) => F3(P[n]), pw = w('pelvis'), d0 = sub(w('thigh_l'), w('thigh_r')), turn = Math.atan2(d0[1], d0[0]), c = Math.cos(-turn), q = Math.sin(-turn);
  // everything is measured in the hips' own frame, so a body that turns side-on for a blow keeps its numbers small
  const j = (n) => { const v = sub(w(n), pw); return [v[0] * c - v[1] * q, v[0] * q + v[1] * c, v[2] + pw[2]]; }, pel = j('pelvis'), neck = j('neck_01'), up = sub(neck, pel);
  const lean = Math.atan2(up[1], up[2]), sh = sub(j('upperarm_l'), j('upperarm_r')), twC = Math.atan2(sh[1], sh[0]);
  const hd = sub(j('Head'), neck), pitch = clamp(Math.atan2(hd[1], hd[2]) - lean, -0.6, 0.9) * 0.6;
  const leg = (k) => { const h = j('thigh_' + k), n = j('calf_' + k), a = j('foot_' + k), b = j('ball_' + k), t = sub(n, h), s = sub(a, n), f = sub(b, a); const at = Math.atan2(t[1], -t[2]), as = Math.atan2(s[1], -s[2]); return [H(at), H(clamp(at - as, 0, 2.6)), H(clamp(Math.atan2(-f[2], Math.max(0.02, f[1])) - 0.5, -0.6, 0.6))]; };
  const arm = (k) => { const s = j('upperarm_' + k), e = j('lowerarm_' + k), h = j('hand_' + k), L = len(sub(e, s)) + len(sub(h, e)), v = sub(h, s), mid = [0, 1, 2].map((i) => (s[i] + h[i]) / 2), pole = nrm(sub(e, mid)); return { v: v.map((q2) => H(q2 / L)), pole: pole.map(H) }; };
  const R = arm('r'), L = arm('l'), grip = nrm(sub(j('index_01_r'), j('pinky_01_r'))), p0 = F3(P0.pelvis);
  return [H(lean), Math.round((pw[0] - p0[0]) * unit * 10), H(twC), H(turn), H(pitch), ...leg('l'), ...leg('r'), ...R.v, ...L.v, ...R.pole, ...L.pole, ...grip.map(H), Math.round((pw[1] - p0[1]) * unit * 10)];
}
if (process.argv.includes('--list')) { for (const n in FILES) console.log(n, lib(n).g.json.animations.map((a) => a.name).join(', ')); process.exit(0); }
const out = {};
for (const name in CLIPS) {
  const [n, clip, N, a, b] = CLIPS[name], { g, sk } = lib(n), an = g.json.animations.find((x) => x.name === clip);
  if (!an) throw new Error('no clip ' + clip); const s = A.sampler(g, an), rows = [];
  const P0 = A.pose(g, sk, s, s.dur * a);
  for (let i = 0; i < N; i++) rows.push(row(A.pose(g, sk, s, s.dur * (a + (b - a) * i / (N - 1))), P0, 80));
  out[name] = { dur: +(s.dur * (b - a)).toFixed(3), rows };
}
const body = Object.keys(out).map((k) => `  ${k}: { dur: ${out[k].dur}, rows: [${out[k].rows.map((r) => '[' + r.join(',') + ']').join(', ')}] },`).join('\n');
const text = `// clips221 — made by tools/anim/clips221.js; do not edit by hand. Moves of a body as whole numbers (what each means is in\n// that file), from Quaternius's Universal Animation Library 1 and 2, Standard, CC0 1.0 (ASSETS.md). Used by js/moves221.js.\n'use strict';\nconst CLIPS221 = {\n${body}\n};\nif (typeof window !== 'undefined') window.CLIPS221 = CLIPS221;\n`;
fs.writeFileSync(path.join(__dirname, '..', '..', 'js', 'clips221.js'), text);
console.log(Object.keys(out).length + ' clips, ' + (text.length / 1024).toFixed(1) + ' KB');
