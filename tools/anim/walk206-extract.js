// walk206-extract.js — Phase 206, "the walk from life": take a recorded walk and turn it into the angles the
// game's skeleton (js/pixelfolk75.js) is posed by, one gait cycle averaged over every whole cycle in the take.
//
//   node tools/anim/walk206-extract.js <file.bvh | file.glb> [AnimName] [--json out.json]
//
// The skeleton's conventions (js/pixelfolk75.js, skeleton() and limb()):
//   leg.a  thigh angle from straight down, forward positive        leg.k  knee bend (thigh angle minus shin angle)
//   leg.f  foot pitch, toe down positive, 0 = flat on the ground    arm.a  upper arm from straight down, forward +
//   arm.e  elbow: forearm angle minus upper-arm angle               twP / twC  hips / shoulders turned, left forward +
//   sway   the hips' sideways shift, in the skeleton's units (a leg of thigh 33 + shin 30)
//   lean   the trunk's forward lean                                  bob   the hips' height about its mean (report only)
// Phase 0 is the left thigh furthest forward (the heel lands a little later, as the toe comes highest). Left and right are folded into one curve
// (the right side is the left half a cycle later), so the walk is symmetrical.
'use strict';
const path = require('path');

const MAPS = {
  cmu: { root: 'Hips', neck: 'Neck', hipL: 'LeftUpLeg', kneeL: 'LeftLeg', ankleL: 'LeftFoot', toeL: 'LeftToeBase', hipR: 'RightUpLeg', kneeR: 'RightLeg', ankleR: 'RightFoot', toeR: 'RightToeBase',
    shL: 'LeftArm', elL: 'LeftForeArm', haL: 'LeftHand', shR: 'RightArm', elR: 'RightForeArm', haR: 'RightHand' },
  ual: { root: 'pelvis', neck: 'neck_01', hipL: 'thigh_l', kneeL: 'calf_l', ankleL: 'foot_l', toeL: 'ball_l', hipR: 'thigh_r', kneeR: 'calf_r', ankleR: 'foot_r', toeR: 'ball_r',
    shL: 'upperarm_l', elL: 'lowerarm_l', haL: 'hand_l', shR: 'upperarm_r', elR: 'lowerarm_r', haR: 'hand_r' },
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function source(file, anim) {
  if (/\.bvh$/i.test(file)) {
    const m = require('./bvh.js').load(file), n = m.frames;
    return { map: MAPS.cmu, dt: m.dt, frames: Array.from({ length: n }, (_, i) => m.pose(i)), name: path.basename(file) };
  }
  const G = require('./glbanim.js'), g = G.load(file), sk = G.skeleton(g), a = g.json.animations.find((x) => x.name === anim);
  if (!a) throw new Error('no animation ' + anim);
  const s = G.sampler(g, a), dt = 1 / 120, n = Math.round(s.dur / dt);
  // an in-place loop: play it three times over so the cycle finder sees whole cycles
  const one = Array.from({ length: n }, (_, i) => G.pose(g, sk, s, i * dt));
  return { map: MAPS.ual, dt, frames: one.concat(one, one), name: anim };
}

function extract(src) {
  const M = src.map, F = src.frames, up = [0, 1, 0], N = F.length;
  // which way the walker goes: the hips' travel over the take, or, for a walk on the spot, the way the toes point
  const travel = sub(F[N - 1][M.root], F[0][M.root]); travel[1] = 0;
  let fwd;
  if (Math.hypot(travel[0], travel[2]) > 20) fwd = norm(travel);
  else { const t = sub(F[0][M.toeL], F[0][M.ankleL]); t[1] = 0; fwd = norm(t); }
  const lat = norm(cross(up, fwd));          // the walker's left
  const sag = (v) => Math.atan2(dot(v, fwd), -dot(v, up));
  const yaw = (v) => Math.atan2(dot(v, fwd), dot(v, lat));
  const legLen = Math.hypot(...sub(F[0][M.hipL], F[0][M.kneeL])) + Math.hypot(...sub(F[0][M.kneeL], F[0][M.ankleL]));
  const scale = 63 / legLen;                 // into the skeleton's units
  // per frame
  const rows = F.map((J) => {
    const r = {};
    for (const s of ['L', 'R']) {
      const th = sag(sub(J[M['knee' + s]], J[M['hip' + s]])), sh = sag(sub(J[M['ankle' + s]], J[M['knee' + s]]));
      const ft = sub(J[M['toe' + s]], J[M['ankle' + s]]);
      r['a' + s] = th; r['k' + s] = th - sh; r['f' + s] = Math.atan2(-dot(ft, up), dot(ft, fwd));
      r['h' + s] = dot(J[M['ankle' + s]], up);
      const ua = sag(sub(J[M['el' + s]], J[M['sh' + s]])), fa = sag(sub(J[M['ha' + s]], J[M['el' + s]]));
      r['ua' + s] = ua; r['e' + s] = fa - ua;
    }
    r.twP = yaw(sub(J[M.hipL], J[M.hipR])); r.twC = yaw(sub(J[M.shL], J[M.shR]));
    const tr = sub(J[M.neck], J[M.root]); r.lean = Math.atan2(dot(tr, fwd), dot(tr, up));
    r.x = dot(J[M.root], lat) * scale; r.z = dot(J[M.root], up) * scale; r.y = dot(J[M.root], fwd) * scale;
    return r;
  });
  // the foot's flat: its pitch while it carries the weight (the lowest third of the ankle's heights)
  for (const s of ['L', 'R']) {
    const hs = rows.map((r) => r['h' + s]).sort((a, b) => a - b), cut = hs[Math.floor(hs.length / 3)];
    const fl = rows.filter((r) => r['h' + s] <= cut).map((r) => r['f' + s]).sort((a, b) => a - b), flat = fl[Math.floor(fl.length / 2)];
    for (const r of rows) r['f' + s] -= flat;
  }
  // cycle starts: the left thigh's furthest-forward moments, at least 0.6 s apart (the heel lands a little after)
  const sm = rows.map((_, i) => { let s = 0, n = 0; for (let k = -6; k <= 6; k++) { const r = rows[i + k]; if (r) { s += r.aL; n++; } } return s / n; });
  const gap = Math.round(0.6 / src.dt), strikes = [];
  for (let i = 1; i < N - 1; i++) {
    let top = true; for (let k = -gap; k <= gap && top; k++) if (k && sm[i + k] !== undefined && sm[i + k] > sm[i]) top = false;
    if (top && i > gap / 2 && i < N - gap / 2) strikes.push(i);
  }
  const cycles = []; for (let c = 0; c + 1 < strikes.length; c++) cycles.push([strikes[c], strikes[c + 1]]);
  if (!cycles.length) throw new Error('no whole gait cycle found in ' + src.name);
  const S = 32, keys = Object.keys(rows[0]), avg = {};
  for (const k of keys) avg[k] = new Array(S).fill(0);
  for (const [a, b] of cycles) for (let p = 0; p < S; p++) {
    const t = a + (b - a) * p / S, i = Math.floor(t), u = t - i;
    for (const k of keys) avg[k][p] += (rows[i][k] * (1 - u) + rows[i + 1][k] * u) / cycles.length;
  }
  // the sideways shift and the height about their cycle means; the forward travel out
  for (const k of ['x', 'z']) { const m = avg[k].reduce((s, v) => s + v, 0) / S; avg[k] = avg[k].map((v) => v - m); }
  // fold left and right into one symmetrical walk
  const half = (arr, p) => arr[(p + S / 2) % S];
  const out = { name: src.name, cycles: cycles.length, seconds: cycles.reduce((s, [a, b]) => s + (b - a) * src.dt, 0) / cycles.length, S };
  const sym = (L, R) => L.map((v, p) => (v + half(R, p)) / 2), anti = (A) => A.map((v, p) => (v - half(A, p)) / 2), even = (A) => A.map((v, p) => (v + half(A, p)) / 2);
  out.legA = sym(avg.aL, avg.aR); out.legK = sym(avg.kL, avg.kR); out.legF = sym(avg.fL, avg.fR);
  out.armA = sym(avg.uaL, avg.uaR); out.armE = sym(avg.eL, avg.eR);
  out.twP = anti(avg.twP); out.twC = anti(avg.twC); out.sway = anti(avg.x); out.bob = even(avg.z);
  out.lean = avg.lean.reduce((s, v) => s + v, 0) / S;
  out.stride = Math.hypot(...sub(F[strikes[strikes.length - 1]][M.root], F[strikes[0]][M.root])) * scale / cycles.length;
  return out;
}

module.exports = { extract, source };

if (require.main === module) {
  const [file, a2, a3, a4] = process.argv.slice(2);
  const anim = a2 && a2 !== '--json' ? a2 : undefined, jsonAt = process.argv.indexOf('--json');
  const w = extract(source(file, anim));
  const r = (v) => (v >= 0 ? ' ' : '') + v.toFixed(2);
  console.log(`${w.name}: ${w.cycles} cycles of ${w.seconds.toFixed(2)} s; lean ${w.lean.toFixed(2)}; stride ${w.stride.toFixed(0)} units`);
  console.log('  ph   legA  legK  legF  armA  armE   twP   twC  sway   bob');
  for (let p = 0; p < w.S; p += 2) console.log(' ' + (p / w.S).toFixed(3), [w.legA, w.legK, w.legF, w.armA, w.armE, w.twP, w.twC, w.sway, w.bob].map((c) => r(c[p])).join(' '));
  if (jsonAt > 0) require('fs').writeFileSync(process.argv[jsonAt + 1], JSON.stringify(w));
}
