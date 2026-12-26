// glbanim.js — read a glTF binary's skeleton and animations, sample joint world positions.
// usage: node glbanim.js <file.glb> list
//        node glbanim.js <file.glb> curves <AnimName> [samples]
'use strict';
const fs = require('fs');

function load(path) {
  const b = fs.readFileSync(path);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('not a glb');
  let off = 12, json = null, bin = null;
  while (off < b.length) {
    const len = b.readUInt32LE(off), type = b.readUInt32LE(off + 4);
    const chunk = b.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(chunk.toString('utf8'));
    else if (type === 0x004e4942) bin = chunk;
    off += 8 + len;
  }
  return { json, bin };
}

const NCOMP = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 };
function accessor(g, i) {
  const a = g.json.accessors[i], v = g.json.bufferViews[a.bufferView];
  const n = NCOMP[a.type], start = (v.byteOffset || 0) + (a.byteOffset || 0);
  const stride = v.byteStride || n * 4, out = [];
  if (a.componentType !== 5126) throw new Error('only float accessors');
  for (let k = 0; k < a.count; k++) {
    const row = [];
    for (let c = 0; c < n; c++) row.push(g.bin.readFloatLE(start + k * stride + c * 4));
    out.push(n === 1 ? row[0] : row);
  }
  return out;
}

// quaternion and matrix helpers
const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
function qrot(q, v) { const p = qmul(qmul(q, [v[0], v[1], v[2], 0]), [-q[0], -q[1], -q[2], q[3]]); return [p[0], p[1], p[2]]; }
function slerp(a, b, t) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) { b = b.map(x => -x); d = -d; }
  if (d > 0.9995) { const r = a.map((x, i) => x + (b[i] - x) * t); const l = Math.hypot(...r); return r.map(x => x / l); }
  const th = Math.acos(d), s = Math.sin(th);
  return a.map((x, i) => (Math.sin((1 - t) * th) * x + Math.sin(t * th) * b[i]) / s);
}
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

function skeleton(g) {
  const nodes = g.json.nodes, parent = {};
  nodes.forEach((n, i) => (n.children || []).forEach(c => { parent[c] = i; }));
  const skin = g.json.skins[0], joints = skin.joints;
  const byName = {}; joints.forEach(j => { byName[nodes[j].name] = j; });
  return { nodes, parent, joints, byName };
}

function sampler(g, anim) {
  const ch = {};
  for (const c of anim.channels) {
    const s = anim.samplers[c.sampler];
    (ch[c.target.node] = ch[c.target.node] || {})[c.target.path] = { t: accessor(g, s.input), v: accessor(g, s.output), interp: s.interpolation || 'LINEAR' };
  }
  let dur = 0; for (const n in ch) for (const p in ch[n]) dur = Math.max(dur, ch[n][p].t[ch[n][p].t.length - 1]);
  return { ch, dur };
}
function valueAt(track, t, path) {
  const T = track.t; if (t <= T[0]) return track.v[0];
  if (t >= T[T.length - 1]) return track.v[T.length - 1];
  let i = 1; while (T[i] < t) i++;
  const u = (t - T[i - 1]) / (T[i] - T[i - 1]);
  if (track.interp === 'STEP') return track.v[i - 1];
  return path === 'rotation' ? slerp(track.v[i - 1], track.v[i], u) : lerp(track.v[i - 1], track.v[i], u);
}

// world positions of every node at time t
function pose(g, sk, smp, t) {
  const W = {};
  const local = i => {
    const n = sk.nodes[i], c = (smp && smp.ch[i]) || {};
    return {
      t: c.translation ? valueAt(c.translation, t, 'translation') : (n.translation || [0, 0, 0]),
      r: c.rotation ? valueAt(c.rotation, t, 'rotation') : (n.rotation || [0, 0, 0, 1]),
      s: c.scale ? valueAt(c.scale, t, 'scale') : (n.scale || [1, 1, 1]),
    };
  };
  const world = i => {
    if (W[i]) return W[i];
    const L = local(i), p = sk.parent[i];
    if (p === undefined) return (W[i] = { pos: L.t, rot: L.r, scl: L.s });
    const P = world(p);
    const pos = qrot(P.rot, [L.t[0] * P.scl[0], L.t[1] * P.scl[1], L.t[2] * P.scl[2]]).map((x, k) => x + P.pos[k]);
    return (W[i] = { pos, rot: qmul(P.rot, L.r), scl: L.s.map((x, k) => x * P.scl[k]) });
  };
  const out = {}; for (const name in sk.byName) out[name] = world(sk.byName[name]).pos;
  return out;
}

module.exports = { load, skeleton, sampler, pose };

if (require.main === module) {
  const [file, cmd, name, ns] = process.argv.slice(2);
  const g = load(file), sk = skeleton(g);
  if (cmd === 'list') {
    for (const a of g.json.animations) { const s = sampler(g, a); console.log(a.name.padEnd(28), s.dur.toFixed(2) + 's'); }
    console.log('joints:', Object.keys(sk.byName).join(' '));
  } else if (cmd === 'pose') {
    const a = g.json.animations.find(x => x.name === name); const s = sampler(g, a);
    const N = +ns || 8, frames = [];
    for (let k = 0; k < N; k++) frames.push(pose(g, sk, s, s.dur * k / N));
    console.log(JSON.stringify({ name, dur: s.dur, frames }));
  }
}
