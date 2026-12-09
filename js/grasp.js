// How a hand closes around a round handle. Each finger bends joint by joint until it touches the handle, as a real
// one does, and the thumb comes around from the other side and rests over the tip of the index finger.
// Works in the hand's own directions, in metres from the wrist: y along the hand, t across the palm to the thumb, n out of the palm.
import { BONES } from './body-rig.js';

const at = Object.fromEntries(BONES.map(b => [b[0], b]));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const FINGERS = ['index', 'middle', 'ring', 'pinky'];
export const PALM = 0.086, SKIN = 0.015;              // the handle lies here along the hand, and the palm's skin starts here above the bones
const FLESH = { index: [0.0115, 0.0108, 0.0078], middle: [0.0118, 0.0108, 0.0078], ring: [0.011, 0.0102, 0.0075], pinky: [0.0095, 0.008, 0.0066] };      // from the bone to the skin of the finger's inner side
const MAX = [92, 108, 72].map(a => a * Math.PI / 180), RAD = Math.PI / 180;

// The resting hand in its own directions (left and right are mirror images)
const W = at.hand_l[2], Y = unit(sub(at.middle_01_l[2], W));
let T = sub(at.index_01_l[2], at.pinky_01_l[2]); T = unit(T.map((v, i) => v - Y[i] * dot(T, Y)));
let N = cross(Y, T); if (dot(N, sub(at.middle_03_l[2], at.middle_01_l[2])) < 0) N = N.map(v => -v);
const own = p => { const d = sub(p, W); return [dot(d, Y), dot(d, T), dot(d, N)]; };
const CHAIN = Object.fromEntries([...FINGERS, 'thumb'].map(f => [f, [...[1, 2, 3].map(j => own(at[`${f}_0${j}_l`][2])), own(at[`${f}_03_l`][3])]]));

// Distance from the handle's middle to the line p-q, seen along the handle
const gap = (p, q, b) => { const d = [q[0] - p[0], q[2] - p[2]], e = [b[0] - p[0], b[1] - p[2]], t = Math.min(1, Math.max(0, (d[0] * e[0] + d[1] * e[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(e[0] - d[0] * t, e[1] - d[1] * t); };
const done = new Map();
// r: radius of the handle. Gives per finger [sideways, bend 1, bend 2, bend 3] in radians, and for the thumb the direction of its three bones
export function grasp(r) {
  const key = Math.round(r * 1e4);
  if (done.has(key)) return done.get(key);
  const b = [PALM, r + SKIN], out = {};
  for (const f of FINGERS) {
    const c = CHAIN[f], d = sub(c[3], c[0]), side = -Math.atan2(d[1], Math.hypot(d[0], d[2])) * (f === 'index' ? 1.35 : 1), bends = [];
    const bone = [0, 1, 2].map(j => { const v = sub(c[j + 1], c[j]), C = Math.cos(side), S = Math.sin(side); return [v[0] * C - v[1] * S, v[0] * S + v[1] * C, v[2]]; });
    let p = c[0], sum = 0;
    for (const j of [0, 1, 2]) {
      const end = a => { const C = Math.cos(sum + a), S = Math.sin(sum + a), v = bone[j]; return [p[0] + v[0] * C - v[2] * S, p[1] + v[1], p[2] + v[0] * S + v[2] * C]; };
      let a = 0;
      while (a < MAX[j] && gap(p, end(a + RAD), b) > r + FLESH[f][j] - 0.001) a += RAD;
      bends.push(a); p = end(a); sum += a;
    }
    out[f] = [side, ...bends];
  }
  // the thumb: around the near side, then across the front of the handle
  const c = CHAIN.thumb, len = [0, 1, 2].map(j => Math.hypot(...sub(c[j + 1], c[j]))), on = (a, g, t) => [b[0] - Math.cos(a * RAD) * (r + g), t, b[1] + Math.sin(a * RAD) * (r + g)];
  const toward = (p, q, l) => { const u = unit(sub(q, p)); return p.map((v, i) => v + u[i] * l); };
  const j3 = on(46, 0.0108, 0.043), tip = on(116, 0.0085, 0.032);
  // the second joint: at the right distance from the first and the third, as far out as at rest
  let q = c[1]; for (let i = 0; i < 40; i++) { q = toward(j3, q, len[1]); q = toward(c[0], q, len[0]); }
  const p3 = toward(q, j3, len[1]), p4 = toward(p3, tip, len[2]);
  out.thumb = [unit(sub(q, c[0])), unit(sub(p3, q)), unit(sub(p4, p3))];
  done.set(key, out);
  return out;
}
export const REST_THUMB = [0, 1, 2].map(j => unit(sub(CHAIN.thumb[j + 1], CHAIN.thumb[j])));
