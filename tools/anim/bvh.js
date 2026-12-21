// bvh.js — read a BVH motion-capture file (CMU style) and give joint world positions per frame.
// usage (module): const B = require('./bvh.js'); const m = B.load(path); m.frames; m.pose(i) -> { JointName: [x,y,z] }
'use strict';
const fs = require('fs');

function load(path) {
  const tok = fs.readFileSync(path, 'utf8').split(/\s+/).filter(Boolean);
  let i = 0; const joints = [], stack = [];
  const next = () => tok[i++];
  if (next() !== 'HIERARCHY') throw new Error('not a BVH file');
  while (i < tok.length) {
    const t = next();
    if (t === 'ROOT' || t === 'JOINT') {
      const j = { name: next(), parent: stack.length ? stack[stack.length - 1] : -1, offset: [0, 0, 0], channels: [] };
      joints.push(j); next(); // '{'
      stack.push(joints.length - 1);
    } else if (t === 'End') {
      next(); next(); // 'Site' '{'
      next(); next(); next(); next(); next(); // OFFSET x y z '}'
    } else if (t === 'OFFSET') {
      joints[stack[stack.length - 1]].offset = [+next(), +next(), +next()];
    } else if (t === 'CHANNELS') {
      const n = +next(), j = joints[stack[stack.length - 1]];
      for (let k = 0; k < n; k++) j.channels.push(next());
    } else if (t === '}') {
      stack.pop();
    } else if (t === 'MOTION') break;
  }
  next(); const nFrames = +next(); next(); next(); const dt = +next(); // Frames: n Frame Time: dt
  const per = joints.reduce((s, j) => s + j.channels.length, 0);
  const data = new Float64Array(nFrames * per);
  for (let k = 0; k < nFrames * per; k++) data[k] = +tok[i++];
  const D = Math.PI / 180;
  const rot = (axis, a) => { const c = Math.cos(a), s = Math.sin(a);
    return axis === 'X' ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 'Y' ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mm = (a, b) => { const r = new Array(9); for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) r[p * 3 + q] = a[p * 3] * b[q] + a[p * 3 + 1] * b[3 + q] + a[p * 3 + 2] * b[6 + q]; return r; };
  const mv = (a, v) => [a[0] * v[0] + a[1] * v[1] + a[2] * v[2], a[3] * v[0] + a[4] * v[1] + a[5] * v[2], a[6] * v[0] + a[7] * v[1] + a[8] * v[2]];
  function pose(f) {
    let c = f * per; const R = [], P = [], out = {};
    for (let k = 0; k < joints.length; k++) {
      const j = joints[k]; let pos = j.offset.slice(), r = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      for (const ch of j.channels) {
        const v = data[c++];
        if (ch.endsWith('position')) pos[{ X: 0, Y: 1, Z: 2 }[ch[0]]] = v + (j.parent < 0 ? 0 : j.offset[{ X: 0, Y: 1, Z: 2 }[ch[0]]]);
        else r = mm(r, rot(ch[0], v * D));
      }
      if (j.parent < 0) { P[k] = pos; R[k] = r; }
      else { const pr = R[j.parent]; P[k] = mv(pr, pos).map((x, q) => x + P[j.parent][q]); R[k] = mm(pr, r); }
      out[j.name] = P[k];
    }
    return out;
  }
  return { joints: joints.map((j) => j.name), frames: nFrames, dt, pose };
}
module.exports = { load };
