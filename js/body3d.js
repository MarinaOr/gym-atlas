// Poses the 3D mannequin for any moment of an exercise, and builds its equipment from simple shapes.
// Input: the 2D pose (figure.js) plus the 3D details a flat drawing can't show (detail3d.js):
// grip width, how the hand holds, elbow flare, stance width, toes out.
// Used by the viewer (viewer3d.js), which also draws the still pictures (tools/stills.html).
// World: metres, Z up, the person faces -Y, their right side is -X.
import { cableStack, sideStack } from './machines.js';
import { BONES } from './body-rig.js';
import { sceneData, FLOOR } from './figure.js';
import { detailFor } from './detail3d.js';
import { grasp, REST_THUMB, FINGERS, PALM, SKIN } from './grasp.js';
import { HANDLE, RIGID, RADIUS } from './handles.js';

// ---------- small vector maths (3x3 matrices are arrays of 3 rows) ----------
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mixv = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const perp = (v, axis) => add(v, axis, -dot(v, axis));           // part of v at right angles to a unit axis
export const rot = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
const mm = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
const ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const RAD = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function turn(axis, a) {          // rotation by angle a (radians) around a unit axis
  const [x, y, z] = axis, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
}
// The rotation that takes direction a0 to a1 and, as closely as possible, b0 to b1
function frameRot(a0, b0, a1, b1) {
  const F = (a, b) => { const u = unit(a), v = unit(perp(b, u)); return [u, v, cross(u, v)]; };
  const A = F(a0, b0), B = F(a1, b1);
  return [0, 1, 2].map(i => [0, 1, 2].map(j => B[0][i] * A[0][j] + B[1][i] * A[1][j] + B[2][i] * A[2][j]));
}
// The smallest rotation that takes direction a to b
function swingRot(a, b) {
  a = unit(a); b = unit(b);
  const c = cross(a, b), l = len(c);
  if (l < 1e-6) return dot(a, b) > 0 ? ID : turn(unit(perp([1, 0.1, 0], a)), Math.PI);
  return turn(mul(c, 1 / l), Math.atan2(l, dot(a, b)));
}

// ---------- rest skeleton ----------
const IX = Object.fromEntries(BONES.map((b, i) => [b[0], i]));
const H0 = BONES.map(b => b[2]), PAR = BONES.map(b => b[1]);
const h0 = n => H0[IX[n]];
const X = [1, 0, 0], Z = [0, 0, 1], FRONT = [0, -1, 0];
const dist = (a, b) => len(sub(h0(b), h0(a)));
const UA = dist('upperarm_l', 'lowerarm_l'), FA = dist('lowerarm_l', 'hand_l'), TH = dist('thigh_l', 'calf_l'), CA = dist('calf_l', 'foot_l');
export const S = (TH + CA) / 78;         // metres per 2D unit
const CX = 120, HIP0 = mul(add(h0('thigh_l'), h0('thigh_r')), 0.5), ANKLE = h0('foot_l')[2], ANKLE_2D = (FLOOR - 158) * S;
const LOOSE = 0.028, HOLD = 0.0145;      // from the palm's bones to the middle of what an open hand touches; radius of a handle
const REST = {};
for (const s of ['l', 'r']) {
  const u = unit(sub(h0('lowerarm_' + s), h0('upperarm_' + s))), f = unit(sub(h0('hand_' + s), h0('lowerarm_' + s)));
  const y = unit(sub(h0('middle_01_' + s), h0('hand_' + s)));
  const th = unit(perp(sub(h0('index_01_' + s), h0('pinky_01_' + s)), y));      // across the palm, toward the thumb side
  let n = cross(y, th);                                                          // out of the palm: where the fingers fold
  if (dot(n, sub(h0('middle_03_' + s), h0('middle_01_' + s))) < 0) n = mul(n, -1);
  REST[s] = { u, f, y, th, n, pole: mul(unit(perp(f, u)), -1), thigh: unit(sub(h0('calf_' + s), h0('thigh_' + s))), calf: unit(sub(h0('foot_' + s), h0('calf_' + s))) };
}
// Limbs twist along their length: each of these bones has a second rotation for its other end (shoulder,
// wrist, hip), and the skin turns gradually from one to the other. They come after the real bones.
export const PAIRS = ['upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'thigh_l', 'thigh_r'];
export const N_BONES = BONES.length, N_MATS = N_BONES + PAIRS.length;
export const PAIR_OF = BONES.map(b => { const i = PAIRS.indexOf(b[0]); return i < 0 ? -1 : N_BONES + i; });
const NEXT = { upperarm: 'lowerarm', lowerarm: 'hand', thigh: 'calf', calf: 'foot' };
function twistWeight(bone, p) {
  const [n, s] = BONES[bone][0].split('_'), a = H0[bone], d = sub(h0(`${NEXT[n]}_${s}`), a);
  const t = clamp(dot(sub(p, a), d) / dot(d, d), 0, 1);
  return n === 'lowerarm' ? t : 1 - t;
}

// ---------- solid body ----------
// Balls that fill the resting body, so nothing goes through it: [bone, centre, radius, part]
const SOLID = [];
const row = (bone, z, w, y0, y1) => { const rad = (y1 - y0) / 2, x = Math.max(0, w - rad * 0.92), n = Math.max(1, Math.ceil(x / 0.045)); for (let i = -n; i <= n; i++) SOLID.push([bone, [x * i / n, (y0 + y1) / 2, z], rad, 'torso']); };
for (const a of [['pelvis', 0.86, 0.125, -0.11, 0.09], ['pelvis', 0.92, 0.158, -0.118, 0.088], ['pelvis', 0.965, 0.15, -0.12, 0.068], ['spine_01', 1.01, 0.135, -0.118, 0.032], ['spine_01', 1.06, 0.116, -0.119, 0.016], ['spine_02', 1.11, 0.117, -0.13, 0.02],
  ['spine_03', 1.16, 0.124, -0.142, 0.03], ['spine_03', 1.2, 0.136, -0.157, 0.048], ['spine_03', 1.245, 0.146, -0.155, 0.058], ['spine_03', 1.295, 0.142, -0.126, 0.065], ['spine_03', 1.345, 0.125, -0.092, 0.06], ['neck_01', 1.43, 0.056, -0.078, 0.028]]) row(...a);
SOLID.push(['head', [0, -0.058, 1.605], 0.092, 'head'], ['head', [0, -0.085, 1.53], 0.072, 'head']);
for (const s of ['l', 'r']) {
  const sg = s === 'l' ? 1 : -1, along = (b, e, n, rad, off, part) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = h0(b + s), c = h0(e + s); SOLID.push([b + s, add(add(a, sub(c, a), t), off(t)), rad(t), part]); } };
  along('thigh_', 'calf_', 9, t => 0.094 - 0.04 * t, t => [0, -0.02 * Math.sin(Math.PI * t), 0], 'thigh' + s);
  along('calf_', 'foot_', 9, t => (t < 0.5 ? 0.055 : 0.055 - 0.05 * (t - 0.5)), t => [0, 0.018 * Math.sin(Math.PI * Math.min(1, t * 1.2)), 0], 'calf' + s);
  along('upperarm_', 'lowerarm_', 5, t => 0.05 - 0.012 * t, () => [0, 0, 0], 'uarm' + s);
  const fx = x => [sg * x, 0, 0];
  SOLID.push(['foot_' + s, add(fx(0.17), [0, -0.012, 0.036]), 0.033, 'foot' + s], ['foot_' + s, add(fx(0.172), [0, -0.07, 0.042]), 0.036, 'foot' + s], ['ball_' + s, add(fx(0.177), [0, -0.142, 0.026]), 0.026, 'foot' + s], ['ball_' + s, add(fx(0.177), [0, -0.18, 0.018]), 0.017, 'foot' + s]);
}
// How far a ball (point, radius) must move to be outside the body parts listed
function pushOff(p, rad, balls, parts) {
  let out = [0, 0, 0];
  for (let it = 0; it < 3; it++) {
    let best = 0, dir = null;
    for (const [c, R, part] of balls) { if (!parts.test(part)) continue; const d = sub(add(p, out), c), l = len(d), g = R + rad - l; if (g > best) { best = g; dir = l > 1e-5 ? mul(d, 1 / l) : FRONT; } }
    if (best < 0.001) break;
    out = add(out, dir, best);
  }
  return out;
}

// ---------- pose ----------
const armOf = (D, i) => (D.arms || D['arm' + i] ? { ...D, ...D.arms, ...D['arm' + i] } : D);
const SIDE = { 1: 'r', 2: 'l' };         // 2D limb 1 = near the viewer / screen left = the body's right
const val = (v, k) => (Array.isArray(v) ? v[0] + (v[1] - v[0]) * k : v);      // a number, or [start, end]
// [x, y, z] or [[...], [...]] for start and end; x points away from the body's middle
const val3 = (v, k, sg) => { const a = Array.isArray(v[0]) ? mixv(v[0], v[1], k) : v; return [a[0] * sg, a[1], a[2]]; };
const v2 = val;
const pv = (v, k, sg) => (Array.isArray(v[0]) && v.length > 2 ? (p => [p[0] * sg, p[1], p[2]])(along(v, k)) : val3(v, k, sg));
// free body: a vector, [start, end], a list of three or more moments, or a function of the moment
const path = (v, k) => (typeof v === 'function' ? v(k) : !Array.isArray(v[0]) ? v : v.length === 2 ? v[0].map((a, i) => a + (v[1][i] - a) * k) : along(v, k));
// a smooth path through a list of points, evenly spread over the movement
const along = (list, k) => {
  const n = list.length - 1, x = clamp(k, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, p = j => list[clamp(j, 0, n)];
  return p(i).map((b, j) => { const a = p(i - 1)[j], c = p(i + 1)[j], d = p(i + 2)[j], m = (c - a) / 2, q = (d - b) / 2; return (2 * t ** 3 - 3 * t * t + 1) * b + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * c + (t ** 3 - t * t) * q; });
};
const bend = (root, target, a, b, pole) => {   // elbow or knee between root and target, pointing toward the pole
  const d = sub(target, root), l = clamp(len(d), Math.abs(a - b) + 1e-4, a + b - 1e-4), u = unit(d);
  const c = (a * a + l * l - b * b) / (2 * a * l);
  return add(add(root, u, a * c), unit(perp(pole, u)), a * Math.sqrt(Math.max(0, 1 - c * c)));
};

// Everything about one moment. k: 0 (start) to 1 (end), or 'bad'. back: on the way back from end to start,
// which matters for exercises that cycle (walking, climbing, pedalling).
// In a walk (steps.js) every second repetition is done with the other leg: back is then 2 or 3 instead of 0 or 1.
export function pose3D(ex, k, way = false, raw = false, prev = null) {
  const back = !!(way & 1), other = !!(way & 2);
  const bad = k === 'bad', D0 = detailFor(ex), D = bad && (ex.badD || D0.bad) ? { ...D0, ...(ex.badD || D0.bad) } : D0;
  const src = D.fig ? { id: ex.id + '#3d', fig: { ...D.fig, bad: { o: {} } } } : ex;
  const kk = bad ? (ex.fig.bad?.from === 's' ? 0 : 1) : k, turnOf = k => Math.acos(clamp(1 - 2 * k, -1, 1));
  const d = sceneData(src, k, true), side = d.view === 'side', J = d.joints;
  const walk = D.walk?.(kk, back && !bad, (back ? -1 : 1) * turnOf(kk));
  if (walk) for (const p of Object.values(J)) { p[0] += walk.dx; p[1] += walk.dy || 0; }
  const V = (name, def) => val(D[name] ?? def, kk);
  const M = new Array(N_MATS);                       // [rotation, head position] per bone
  const set = (n, R, p) => { M[typeof n === 'number' ? n : IX[n]] = [R, p]; };
  const head = (n, parent = BONES[PAR[IX[n]]][0]) => { const [R, p] = M[IX[parent]]; return add(p, rot(R, sub(h0(n), h0(parent)))); };
  const point = (bone, rest) => { const [R, p] = M[IX[bone]]; return add(p, rot(R, sub(rest, h0(bone)))); };

  // depth of the joints in front views, from how foreshortened the limbs are drawn
  const dep = {};
  if (!side) {
    const L = { ua: 28, fa: 26, th: 40, sh: 38, t: 50 };
    const dz = (a, b, l) => (d.sc[l] < 0.999 ? Math.sqrt(Math.max(0, L[l] ** 2 - Math.hypot(J[b][0] - J[a][0], J[b][1] - J[a][1]) ** 2)) : 0);
    dep.N = dep.S = dep.H = dep.S1 = dep.S2 = dz('P', 'N', 't');
    for (const i of '12') {
      dep['E' + i] = dep.S + dz('S' + i, 'E' + i, 'ua');
      dep['W' + i] = dep['E' + i] + dz('E' + i, 'W' + i, 'fa');
      dep['K' + i] = dz('P' + i, 'K' + i, 'th');
      dep['F' + i] = dep['A' + i] = dep['T' + i] = dep['K' + i] + dz('K' + i, 'A' + i, 'sh');
    }
  }
  const map = (p, depth = 0) => (side ? [0, -(p[0] - CX) * S, (FLOOR - p[1]) * S] : [(p[0] - CX) * S, -depth * S, (FLOOR - p[1]) * S]);
  const mapd = (x, y, z = 0) => (side ? [0, -x, -y] : [x, -z, -y]);
  const J3 = n => (J[n] ? map(J[n], dep[n] || 0) : null);
  // cycling movements: angle in the turn, 0..2 pi
  const theta = bad ? 0 : turnOf(kk) * (back ? -1 : 1);
  // pedals turn in a circle (or an ellipse) around the crank
  const crank = i => { const c = D.crank, a = theta + (i === '2' ? Math.PI : 0); return map([c.c[0] + Math.cos(a) * c.r[0], c.c[1] + Math.sin(a) * c.r[1]]); };

  // --- spine: along the 2D torso curve; twist turns the chest against the hips
  const P = J.P, N = J.N, t = d.t * RAD, pf = [-Math.sin(t), Math.cos(t)];
  const C = [(P[0] + N[0]) / 2 - pf[0] * d.sp, (P[1] + N[1]) / 2 - pf[1] * d.sp];
  let lean = 0;                                        // extra tilt of the upper body, so planted hands reach the floor
  const tangent = u => rot(turn(X, lean), unit(mapd((1 - u) * (C[0] - P[0]) + u * (N[0] - C[0]), (1 - u) * (C[1] - P[1]) + u * (N[1] - C[1]), (dep.N || 0) / 2)));
  const left0 = side ? X : mapd(pf[0], pf[1]);
  const twist = (V('tw', 0) + V('roll', 0)) * RAD;
  const spineRot = (up, w) => { const R = frameRot(Z, X, up, left0); return twist && w ? mm(turn(up, twist * w), R) : R; };
  let root = add(J3('P'), [0, 0, V('dz', 0) + (D.hop && !bad ? D.hop * Math.sin(Math.PI * kk) : 0)]);
  const roll = V('roll', 0) * RAD; let Rp = spineRot(tangent(0.05), D.twp || (roll ? 1 : 0));
  let build = () => {
    set('pelvis', Rp, sub(root, rot(Rp, sub(HIP0, h0('pelvis')))));
    for (const [n, u, w] of [['spine_01', 0.3, 0.35], ['spine_02', 0.5, 0.7], ['spine_03', 0.85, 1]]) set(n, spineRot(tangent(u), w), head(n));
    const up = rot(turn(X, lean), unit(sub(J3('H'), J3('N')))), look = D.look ?? 1;
    set('neck_01', spineRot(unit(mixv(rot(M[IX.spine_03][0], Z), up, 0.55)), look), head('neck_01'));
    set('head', spineRot(up, look), head('head'));
  };
  // A body posed freely in the room (D.body), for floor work and positions a flat drawing can't describe.
  // at: middle of the hips; up and fr: where the spine and the belly point; flex (+ rounded, - arched), side (+ to the left)
  // and tw (+ to the left): degrees between hips and chest; nod and turn: the head against the chest; down: rests on the floor
  const B = D.body, b = (n, def = 0) => (typeof B[n] === 'function' ? B[n](kk) : val(B[n] ?? def, kk));
  const free = !B ? null : () => {
    const u0 = path(B.up || Z, kk), R0 = frameRot(Z, FRONT, u0, B.fr ? path(B.fr, kk) : cross(X, u0)), bent = (f, s, w) => mm(mm(R0, turn(Z, w)), mm(turn(X, f), turn([0, 1, 0], s))), f = b('flex') * RAD, s = b('side') * RAD, w = b('tw') * RAD;
    const thin = (R, v) => (v ? R.map(r => [r[0] * (1 - 0.04 * v), r[1] * (1 - 0.46 * v), r[2]]) : R);      // the belly drawn in
    Rp = R0; set('pelvis', R0, sub(root, rot(R0, sub(HIP0, h0('pelvis')))));
    set('spine_01', bent(f * 0.3, s * 0.3, w * 0.3), head('spine_01')); set('spine_02', bent(f * 0.65, s * 0.65, w * 0.65), head('spine_02')); set('spine_03', bent(f, s, w), head('spine_03'));
    const n = b('nod') * RAD, t = b('turn') * RAD, C = M[IX.spine_03][0];
    set('neck_01', mm(C, mm(turn(Z, t * 0.4), turn(X, n * 0.5))), head('neck_01')); set('head', mm(C, mm(turn(Z, t), turn(X, n))), head('head'));
    if (B.belly) for (const q of ['spine_01', 'spine_02']) M[IX[q]][0] = thin(M[IX[q]][0], b('belly') * (q === 'spine_01' ? 1 : 0.75));
  };
  if (free) { root = path(B.at, kk); build = free; }
  build();

  // --- arms
  const want = {}, G = {}, hand = {}, joints = {};   // where the hands should hold, where they hold, how they are turned
  const rackPoint = () => (D.bar === 'back' ? point('spine_03', [0, 0.098, 1.385]) : D.bar === 'front' ? point('spine_03', [0, -0.118, 1.365]) : D.bar === 'hips' ? point('pelvis', [0, -0.165, 0.885]) : null);
  let balls = [];
  const shift = { 1: [0, 0, 0], 2: [0, 0, 0] };       // what moves the hands out of the body
  // where the cable of a hand comes from
  const cables = d.props.filter(p => p.k === 'cable'), pulleys = { 1: null, 2: null };
  for (const i of '12') { const c = cables.find(p => p.refs?.to === 'W' + i) || cables[0]; if (c) pulleys[i] = add(map(c.from), side ? [0, 0, 0] : [0, 0.1, 0]); if (D.pulley) pulleys[i] = D.pulley; }
  const kinds = new Set(d.props.filter(p => Object.values(p.refs).some(j => j && j[0] === 'W')).map(p => p.k));
  const joined = !D.one && (kinds.has('bar') || kinds.has('barF') || kinds.has('kb') || kinds.has('wheel') || !!D.goblet || !!D.barhalf || !!D.hands || RIGID.has(D.handle));      // both hands on one thing
  // a flat hand lies on the floor, the mat or the bench it is drawn on
  const flatAt = g => {
    if (g[2] < 0.07) return d.props.some(p => p.k === 'mat') ? 0.005 : 0;
    const b = d.props.find(p => p.k === 'bench'), top = b && (FLOOR - b.y) * S, x = CX - g[1] / S;
    return b && Math.abs(g[2] - top) < 0.08 && x > b.x - 4 && x < b.x + b.w + 4 ? top : null;
  };
  const solveArms = () => {
    const rack = rackPoint(), Rs = M[IX.spine_03][0], up = rot(Rs, Z), fr = rot(Rs, FRONT);
    for (const i of '12') {
      const s = SIDE[i], sg = s === 'l' ? 1 : -1, out = B ? mul(rot(Rs, X), sg) : [sg, 0, 0], r0 = REST[s];
      const Q = armOf(D, i), v = (n, def) => val(Q[n] ?? def, kk);
      let along = null;
      let g = rack && !Q.free ? add(rack, out, v('g', 0.3)) : J3((side && Q.h === 'flat' ? 'G' : 'W') + i);
      if (side && !(rack && !Q.free)) g = add(g, out, v('g', 0.2));
      if (Q.off) g = add(g, val3(Q.off, kk, sg));
      if (Q.grab) g = typeof Q.grab === 'function' ? Q.grab(kk) : Array.isArray(Q.grab[0]) ? mixv(Q.grab[0], Q.grab[1], kk) : Q.grab;        // a fixed point in the room
      if (Q.hand) { const p = path(Q.hand, kk); g = [p[0] * sg, p[1], p[2]]; }                     // a point in the room, x away from the middle
      if (D.hands) {                                 // both hands together along a curve through three points
        const [a, b, c] = D.hands, q = 1 - kk, m = [0, 1, 2].map(j => 2 * b[j] - (a[j] + c[j]) / 2);
        g = add([0, 1, 2].map(j => q * q * a[j] + 2 * q * kk * m[j] + kk * kk * c[j]), out, v('g', 0.04));
        if (Q.hoff) g = add(g, Q.hoff);
        if (D.stack) { const u = unit(sub(pulleys[1], g)), a = unit(perp(D.stack, u)); g = add(g, a, i === '1' ? 0.046 : -0.046); along = a; }      // one hand above the other on the same handle
      }
      if (Q.h === 'hip') g = point('pelvis', Q.hip ? val3(Q.hip, kk, sg) : [sg * 0.165, -0.05, 0.965]);                           // hand on the hip
      if (Q.on) { const [b, t, o] = Q.on, n = b.replace('*', s), e = NEXT[b.split('_')[0]], a = h0(n); g = point(n, add(e ? add(a, sub(h0(e + '_' + n.slice(-1)), a), t) : [0, 0, 0], val3(o, kk, sg))); }
      g = add(g, shift[i]);
      if (side && Q.h === 'flat' && !Q.on && !Q.grab && !Q.hand && !Q.palm) { const top = flatAt(g); if (top != null) g = [g[0], g[1], top + 0.017]; }
      if (g[2] < 0.005 && !D.fix) g = [g[0], g[1], 0.005];
      want[i] = g;
      // the shoulder blade lifts when the arm goes overhead, and for shrugs
      const base = head('clavicle_' + s), reach = unit(sub(g, add(base, rot(Rs, sub(h0('upperarm_' + s), h0('clavicle_' + s))))));
      const elev = Math.acos(clamp(-dot(reach, up), -1, 1)) / RAD;
      const lift = clamp((elev - 70) / 110, 0, 1) * 24 + Math.asin(clamp(d.shr * S / 0.153, -0.6, 0.6)) / RAD + v('lift', 0);
      const Rc = mm(mm(turn(fr, sg * lift * RAD), turn(up, -sg * v('pro', 0) * RAD)), Rs);    // pro: + reaches forward, - squeezes back
      set('clavicle_' + s, Rc, base);
      const sh = head('upperarm_' + s), full = UA + FA + PALM;
      const tdir = a => add(add(mul(out, a[0]), fr, a[1]), up, a[2]);               // direction given as [out, front, up] of the chest
      const reach2 = len(sub(J3('W' + i), J3('S' + i))) / (54 * S);
      const sweep = typeof Q.sweep === 'function' ? Q.sweep(theta, kk) : Q.sweep && { az: v2(Q.sweep.az, kk), el: v2(Q.sweep.el ?? 0, kk), ext: v2(Q.sweep.ext ?? 0.95, kk) };
      let tpole = Q.tpole;
      if (sweep) {
        // az: 0 = straight out to the side, 90 = in front; el: up from shoulder height
        const a = sweep.az * RAD, e = sweep.el * RAD;
        g = add(sh, unit(tdir([Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)])), full * (sweep.ext ?? 0.95));
        want[i] = g;
        tpole = tpole || [Math.sin(a) * 0.9, -Math.cos(a) - 0.15, -0.35];
      } else if (!rack && !D.fix && !Q.plant && !Q.grab && !Q.hand && !Q.on && Q.h !== 'flat' && Q.h !== 'hip' && reach2 > 0.9) {
        // an arm drawn straight is straight in 3D too, whatever the grip width
        want[i] = g = add(sh, unit(sub(g, sh)), full * Math.min(0.995, reach2));
        if (len(shift[i]) > 0.002) want[i] = g = add(sh, unit(sub(g, sh)), full * Math.min(0.985, reach2));
      }
      // the way the elbow points: the drawing's bend, opened to the side by the flare angle
      let pole = perp(sub(J3('E' + i), J3('S' + i)), unit(sub(J3('W' + i), J3('S' + i))));
      pole = len(pole) < 1e-4 ? mul(fr, -1) : unit(pole);
      const fl = v('fl', side ? 12 : 0) * RAD;
      if (fl) pole = add(mul(pole, Math.cos(fl)), side ? out : FRONT, side ? Math.sin(fl) : -Math.sin(fl));
      else if (!side && reach2 > 0.85 && !rack) pole = add(mul(pole, 0.25), fr, -1);      // hanging arms: elbows point back
      if (tpole) pole = tdir(Array.isArray(tpole[0]) ? mixv(tpole[0], tpole[1], kk) : tpole);
      if (Q.pole) pole = B ? (p => [p[0] * sg, p[1], p[2]])(path(Q.pole, kk)) : val3(Q.pole, kk, sg);
      pole = unit(pole);
      const type = Q.h ?? 'neu', flat = type === 'flat' || type === 'hip';
      let wrist = g, at, el, fd, y, n, Rh;
      // fingers: closed around a handle (1), relaxed, or flat on the floor
      const curl = Q.curl ?? (flat ? 0.02 : d.props.some(p => Object.values(p.refs).some(j => j && j[0] === 'W')) || rack || D.hang ? 1 : 0.35);
      const holds = curl === 1 && !flat, rad = Q.r ?? RADIUS[D.handle] ?? HOLD, pulley = pulleys[i], GRIP = holds ? rad + SKIN : LOOSE, bent = v('wrist', 0) * RAD;
      for (let it = 0; it < 6; it++) {
        const dd = sub(wrist, sh), max = (UA + FA) * 0.998;
        at = len(dd) > max ? add(sh, unit(dd), max) : wrist;
        el = bend(sh, at, UA, FA, pole);
        fd = unit(sub(at, el));
        if (flat) {
          y = unit(pv(Q.fingers || (type === 'hip' ? [-0.25, -0.85, -0.45] : [0, -1, 0]), kk, sg)); n = unit(pv(Q.palm || (type === 'hip' ? [-1, 0.1, -0.1] : [0, 0, -1]), kk, sg));
          if (type === 'hip') { y = rot(Rp, y); n = rot(Rp, n); }
          Rh = frameRot(r0.y, r0.n, y, n);
          wrist = add(add(g, y, -0.02), n, -0.04);
        } else {
          const flex = unit(cross(fd, unit(cross(unit(sub(at, sh)), pole))));       // the way the forearm folds: thumb side of a neutral grip
          let th = flex;
          if (type === 'pro') th = mul(out, -1);
          else if (type === 'sup') th = out;
          else if (typeof type === 'number' || Array.isArray(type)) {               // degrees from neutral: + palm down, - palm up
            const a = val(type, kk) * RAD, b = cross(fd, flex);
            th = add(mul(flex, Math.cos(a)), b, sg * Math.sin(a));
          }
          if (along) th = along;
          else if (Q.thumb) th = val3(Q.thumb, kk, sg);
          else if (pulley && (type === 'par' || Q.slope)) {                          // the handle turns with the cable
            const u = unit(perp(sub(pulley, g), X)), a = v('slope', 0) * RAD;
            th = type === 'par' ? mul(cross(X, u), -1) : add(mul(th, Math.cos(a)), u, Math.sin(a));
          }
          else if (pulley && D.handle === 'single' && (!D.one || D.one == i)) { const t = perp(th, unit(sub(pulley, g))); if (len(t) > 0.2) th = t; }      // hangs straight on its cable
          else if (pulley && D.handle === 'rope' && D.knob && Q.h !== 'pro') th = add(unit(th), unit(sub(pulley, g)), -D.knob * v('give', 0.6));      // the rope lies slanting in the hand, the way the cable pulls it
          th = unit(th);
          y = perp(fd, th);
          y = unit(len(y) < 0.3 ? add(y, perp(fr, th), 0.5) : y);
          if (bent) y = rot(turn(unit(cross(rot(frameRot(r0.th, r0.y, th, y), r0.n), y)), bent), y);      // + bent back, - curled in
          Rh = frameRot(r0.th, r0.y, th, y);
          n = rot(Rh, r0.n);
          wrist = add(add(g, y, -PALM), n, -GRIP);
        }
      }
      G[i] = flat ? add(add(at, y, 0.02), n, 0.04) : add(add(at, y, PALM), n, GRIP);
      hand[i] = { y, n, th: rot(Rh, r0.th) };
      const u = unit(sub(el, sh));
      // the elbow is a hinge: both arm bones turn around the same axis, at right angles to the plane of the arm
      const hinge = unit(cross(unit(sub(at, sh)), pole)), hinge0 = unit(cross(r0.u, r0.pole));
      set('upperarm_' + s, frameRot(r0.u, hinge0, u, hinge), sh);
      set(N_BONES + PAIRS.indexOf('upperarm_' + s), (side1 => mm(swingRot(side1, u), mm(swingRot(rot(Rc, r0.u), side1), Rc)))(rot(Rc, out)), sh);      // via straight out to the side, so it never flips overhead
      set('lowerarm_' + s, frameRot(r0.f, hinge0, fd, hinge), el);
      set(N_BONES + PAIRS.indexOf('lowerarm_' + s), frameRot(r0.f, r0.th, fd, hand[i].th), el);
      set('hand_' + s, Rh, at);
      joints['S' + i] = sh; joints['E' + i] = el; joints['W' + i] = at;
      const closed = holds && grasp(rad), dir = v => add(add(mul(y, v[0]), hand[i].th, v[1]), n, v[2]), apart = unit(cross(y, hand[i].th));
      const fold = unit(cross(y, n)), acrossPalm = unit(cross(hand[i].th, n)), tipIn = unit(cross(y, mul(hand[i].th, -1)));
      for (const f of [...FINGERS, 'thumb']) {
        let R = Rh;
        for (const j of [1, 2, 3]) {
          const b = `${f}_0${j}_${s}`, p = head(b, j === 1 ? 'hand_' + s : `${f}_0${j - 1}_${s}`);
          if (closed) R = f === 'thumb' ? mm(swingRot(dir(REST_THUMB[j - 1]), dir(closed.thumb[j - 1])), Rh) : mm(turn(fold, closed[f].slice(1, j + 1).reduce((a, b) => a + b)), mm(turn(apart, closed[f][0]), Rh));
          else if (f !== 'thumb') R = mm(turn(fold, [0, 50, 78, 45][j] * curl * RAD), R);
          else R = mm(turn(j === 1 ? acrossPalm : tipIn, [0, 48, 30, 38][j] * curl * RAD), R);       // the thumb closes over the fingers
          set(b, R, p);
        }
      }
    }
  };
  // --- legs
  const pair = side && evenFeet(src, bad), lack = {};
  // height of the surface a foot rests on: a number, or the top of the drawing's bench, box …
  const restAt = r => { if (typeof r !== 'string') return r == null ? null : val(r, kk); const p = d.props.find(q => q.k === r); return (FLOOR - p.y) * S; };
  const solveLegs = () => {
    for (const i of '12') {
      const n = other ? (i === '1' ? '2' : '1') : i;             // n: whose part of the movement this leg does
      const s = SIDE[i], sg = s === 'l' ? 1 : -1, out = [sg, 0, 0], r0 = REST[s]; let ft = d['ft' + n];
      const step = !bad && walk?.feet?.[n - 1], Q = { ...D, ...D.legs, ...D['leg' + n], ...(walk && D['leg' + n]?.pin && { pin: [D['leg' + n].pin[0] + walk.dx, D['leg' + n].pin[1]] }), ...(step && { pin: step.b }) }, v = (n, def) => val(Q[n] ?? def, kk);
      const standing = side || Math.abs(ft - 90) < 60;                     // front view: the foot points at the viewer
      let toe = v('to', side ? 6 : standing ? clamp((i === '1' ? ft - 90 : 90 - ft) * 1.4, 4, 55) : 0) * RAD;
      const hip = head('thigh_' + s);
      let ankle = D.crank && !bad ? crank(i) : J3('F' + (pair ? '1' : n)), lift = 0;
      if (step) { if (step.a) ankle = map(step.a); ft = step.ft ?? ft; if (step.up) lift = 0.05; }
      else if (Q.way && !bad) { const w = along(Q.way, kk); ankle = map([w[0] + (walk?.dx || 0), w[1]]); ft = w[2]; }                // the foot follows a path [x, y, foot angle]
      if (D.climb && !bad) {                         // stairs that move down: one foot rides down, the other steps up
        const u = back ? 1 - k : k, [a, b] = D.climb, up = (i === '1') === back, e = clamp(u * 1.25 - 0.25, 0, 1), f = clamp(u * 1.6, 0, 1), q = x => x * x * (3 - 2 * x);
        ankle = up ? map([a[0] + (b[0] - a[0]) * q(e) - 5 * Math.sin(Math.PI * u) * (1 - u), a[1] + (b[1] - a[1]) * q(f) - 8 * Math.sin(Math.PI * u)]) : map([b[0] + (a[0] - b[0]) * u, b[1] + (a[1] - b[1]) * u]);
        ft = up ? 24 * Math.sin(Math.PI * Math.min(1, u * 1.3)) * (1 - u) : 0;
      }
      if (D.hop && !bad) lift = D.hop * Math.sin(Math.PI * kk), ankle = add(ankle, [0, 0, lift]);
      if (side) ankle[0] = sg * v('st', 0.11);
      ankle = add(ankle, [0, 0, ANKLE - ANKLE_2D]);
      if (Q.aoff) ankle = add(ankle, val3(Q.aoff, kk, sg));
      let jpole = null;
      if (Q.at) { const p = path(Q.at, kk); ankle = [p[0] * sg, p[1], p[2]]; }                      // the ankle at a point in the room
      if (Q.j) {                                       // from the hips: thigh forward, thigh out, turned out, knee bent (degrees)
        const [a, o, t, q] = path(Q.j, kk).map(x => x * RAD), w = v => rot(M[IX.pelvis][0], [v[0] * sg, -v[1], v[2]]), u = w([Math.sin(o), Math.cos(o) * Math.sin(a), -Math.cos(o) * Math.cos(a)]);
        jpole = rot(turn(u, -sg * t), w([0, Math.cos(a), Math.sin(a)]));
        ankle = add(add(hip, u, TH + CA * Math.cos(q)), jpole, -CA * Math.sin(q));
      }
      if (Q.over && !bad) { ankle = add(ankle, val3(Q.over, kk, sg), Math.sin(Math.PI * kk)); lift = Q.over[2] * Math.sin(Math.PI * kk); }        // the way a foot goes around something
      let pole = walk && side ? FRONT : perp(sub(J3('K' + n), J3('P' + n)), unit(sub(J3('A' + n), J3('P' + n))));
      pole = len(pole) < 1e-4 ? rot(Rp, FRONT) : unit(pole);
      if (!side && standing) { const q = Q.kn == null ? toe : v('kn') * RAD; pole = [Math.sin(q) * sg, -Math.cos(q), 0]; }       // knees over the toes
      else if (!side) pole = FRONT;                                        // lying on the side: knees bend forward, not up or down
      const kn = v('kn', toe / RAD) * RAD;
      if (side && kn) pole = add(mul(pole, Math.cos(kn)), out, Math.sin(kn));
      if (Q.kpole) pole = B ? (p => [p[0] * sg, p[1], p[2]])(path(Q.kpole, kk)) : val3(Q.kpole, kk, sg);
      if (jpole) pole = jpole; else if (Q.kdir) pole = path(Q.kdir, kk);
      // sitting with the leg turned out around the hip, in one piece: thigh level, shin hanging, foot in line with the thigh
      if (Q.swing) { toe = v('swing') * RAD; pole = [sg * Math.sin(toe), -Math.cos(toe), 0]; ankle = add(add(hip, pole, TH * 0.998 + CA * 0.2), Z, -TH * 0.05 - CA * 0.98); }
      pole = unit(pole);
      // kneeling: the shin lies on the floor and the top of the foot rests on it, toes pointing back
      const kneel = side && !Q.foot && Math.abs(ft - 180) < 12 ? clamp((0.17 - ankle[2]) / 0.07, 0, 1) : 0, rest = restAt(Q.rest), x = sg * 0.175;
      let knee, f, Rf, ball;

      for (let pass = 0; pass < (rest != null || Q.pin || kneel ? 6 : 2); pass++) {
        lack[i] = 0; const dd = sub(ankle, hip), max = (TH + CA) * 0.9995;
        if (len(dd) > max) {
          if (!B && (Math.abs(ft) < 12 || !side || Q.pin)) { const h = max * max - dd[0] ** 2 - dd[1] ** 2; if (h > 0) lack[i] = (-dd[2] - Math.sqrt(h)) * (step?.up ? 0 : Q.pin ? 1 : clamp(1 - (ankle[2] - ANKLE - (rest || 0)) / 0.03, 0, 1)); }      // a planted foot stays down: the hips come lower
          ankle = add(hip, unit(dd), max);
        }
        knee = bend(hip, ankle, TH, CA, pole); const u = unit(sub(knee, hip)), c = unit(sub(ankle, knee));
        const hinge = unit(cross(unit(sub(ankle, hip)), pole)), hinge0 = unit(cross(r0.thigh, FRONT));
        set('thigh_' + s, frameRot(r0.thigh, hinge0, u, hinge), hip);
        // in free poses the hip first folds forward, then goes to the side, so the skin never turns the long way round
        const ax = rot(Rp, X), a0 = B ? Math.atan2(dot(u, rot(Rp, FRONT)), -dot(u, rot(Rp, Z))) : 0, fold = (a0 < -2 ? a0 + 2 * Math.PI : a0) * (1 - dot(u, ax) ** 2), Rf0 = fold ? mm(turn(ax, -fold), Rp) : Rp;
        set(N_BONES + PAIRS.indexOf('thigh_' + s), mm(swingRot(rot(Rf0, r0.thigh), u), Rf0), hip);
        set('calf_' + s, frameRot(r0.calf, hinge0, c, hinge), knee);
        // foot: forward from the drawing, turned out by the toe angle
        const a = (ft - 30 * kneel) * RAD;
        let fu;
        if (side) { fu = [0, -Math.sin(a), Math.cos(a)]; f = rot(turn(fu, sg * toe), [0, -Math.cos(a), -Math.sin(a)]); }
        else if (standing) { f = [sg * Math.sin(toe), -Math.cos(toe), 0]; fu = Z; }
        else { f = FRONT; fu = mul(c, -1); }                                          // lying on the side: ankle at a right angle
        if (B && !Q.foot) { const e = v('pt', 0) * RAD, kd = unit(cross(hinge, c)); f = add(mul(kd, Math.cos(e)), c, Math.sin(e)); fu = add(mul(c, -Math.cos(e)), kd, Math.sin(e)); }      // pt: 0 = foot at a right angle to the shin, 60 = toes pointed
        if (Q.foot) { f = pv(Q.foot, kk, sg); fu = pv(Q.footUp || [0, 0, 1], kk, sg); }
        Rf = frameRot(FRONT, Z, f, fu);
        set('foot_' + s, Rf, ankle);
        ball = head('ball_' + s); const flatF = [f[0], f[1], 0];
        // up on the toes: the toes stay flat on the floor
        const onToes = f[2] < (Q.pin ? -0.001 : -0.2) && len(flatF) > 0.15 && Rf[2][2] > 0.1 && (Q.toes ?? (Q.pin ? !step?.up : ball[2] < 0.08 + (rest || 0)));
        set('ball_' + s, onToes ? frameRot(FRONT, Z, flatF, Z) : Rf, ball);
        if (step?.b && f[2] < 0) set('ball_' + s, frameRot(FRONT, Z, mixv(unit(flatF), f, clamp((ball[2] - 0.02 - (rest || 0)) / 0.1, 0, 1)), Z), ball);      // a foot that leaves the floor lets its toes down bit by bit
        if (Q.pin) {                                       // the ball of the foot stays on one spot
          const e = sub(map(Q.pin), point('ball_' + s, [x, -0.14, 0]));
          if (Math.abs(e[1]) + Math.abs(e[2]) < 0.0005) break;
          ankle = add(ankle, [0, e[1], e[2]]); continue;
        }
        let low = Math.min(point('foot_' + s, [x, 0.012, 0])[2], point('foot_' + s, [x, -0.05, 0.004])[2], point('ball_' + s, [x, -0.14, 0])[2], point('ball_' + s, [x, -0.195, 0.004])[2]);
        if (Rf[2][2] < 0.3) low = Math.min(low, point('foot_' + s, [x, -0.08, 0.068])[2], point('ball_' + s, [x, -0.15, 0.036])[2], point('ball_' + s, [x, -0.195, 0.022])[2]);      // the top of the foot
        if (rest != null || kneel) { const e = ((rest || 0) + lift - low) * (rest != null ? 1 : kneel); if (Math.abs(e) < 0.0005) break; ankle = add(ankle, [0, 0, e]); if (rest == null && kneel < 1) break; continue; }
        if (low > -0.003 || Q.under) break;
        ankle = add(ankle, [0, 0, -low]);
      }
      joints['P' + i] = hip; joints['K' + i] = knee; joints['A' + i] = ankle; joints['T' + i] = add(ball, rot(Rf, [0, -0.07, 0]));
    }
  };
  const solid = () => { balls = SOLID.filter(x => M[IX[x[0]]]).map(([b, c, R, part]) => [point(b, c), R, part]); };
  solveLegs();
  for (let it = 0; !D.hang && !D.fix && it < 3; it++) {
    const l = Math.max(lack[1], lack[2]);
    if (l < 0.0005) break;
    root = add(root, [0, 0, -l]);
    build(); solveLegs();
  }
  // resting on the floor: the lowest part of the body touches it
  for (let it = 0; B?.down && it < 5; it++) {
    solid();
    const w = b('down'), low = Math.min(...balls.filter(([, , p]) => !/uarm/.test(p)).map(([c, R, p]) => c[2] - R * (p === 'head' ? 1 : 0.97)));
    if (Math.abs(low * w) < 0.001) break;
    root = add(root, [0, 0, -low * w]);
    build(); solveLegs();
  }
  // kneeling and lying: knees, thighs and hips stay above the floor
  for (let it = 0; !D.hang && !D.fix && it < 4; it++) {
    solid();
    const low = Math.min(...balls.filter(([, , p]) => /thigh|calf|torso|head/.test(p)).map(([c, R]) => c[2] - R * 0.93));
    if (low > -0.004) break;
    root = add(root, [0, 0, -low]);
    build(); solveLegs();
  }
  solveArms();
  // hands planted on the floor: the body comes down until they reach it (on the toes the hips too, kneeling only the chest)
  for (let it = 0; side && D.h === 'flat' && !D.on && !D.fix && rot(M[IX.spine_03][0], FRONT)[2] < 0 && it < 8; it++) {
    const down = [1, 2].filter(i => want[i][2] <= 0.03), e = Math.max(...down.map(i => G[i][2] - want[i][2])), hips = Math.abs(d.ft2 - 180) < 12 ? 0 : 0.6;
    if (!down.length || e < 0.0015) break;
    root = add(root, [0, 0, -e * hips]); lean += e * (1 - hips) / 0.45;
    build(); solveLegs(); solveArms();
  }
  // hanging from a bar or pressing up from fixed handles: the hands stay, the body moves until they reach
  for (let it = 0; D.fix && it < 5; it++) {
    const e = mul(add(sub(want[1], G[1]), sub(want[2], G[2])), 0.5);
    if (len(e) < 0.002) break;
    root = add(root, [0, D.h === 'flat' ? e[1] : 0, e[2]]);
    build(); solveLegs(); solveArms();
  }
  // the body moves until a hand reaches its place: B.reach = which hands
  for (let it = 0; B?.reach && it < 8; it++) {
    const e = mul([...B.reach].reduce((a, i) => add(a, sub(want[i], G[i])), [0, 0, 0]), 1 / B.reach.length);
    if (len(e) < 0.002) break;
    root = add(root, B.reach.length > 1 ? [0, e[1], e[2]] : e); build(); solveLegs(); solveArms();
  }
  // hands, forearms and what they hold stay outside the body
  const pushes = !D.fix && !D.bar && !B, stick = !D.one && (RIGID.has(D.handle) || D.handle === 'rope' || D.clear), away = D.away || ((joined && !side) || stick ? [0, -1, 0] : null);
  const table = pushes && raw !== 'push' ? shiftTable(ex) : null;
  if (table) {
    const x = clamp(kk, 0, 1) * (table.length - 1), i0 = Math.min(table.length - 2, Math.floor(x));
    for (const i of '12') shift[i] = mixv(table[i0][i], table[i0 + 1][i], x - i0);
    solveArms();
  } else if (pushes && prev) for (const i of '12') shift[i] = mul(prev[i], 0.6);
  if (pushes && (raw === 'push' || bad)) for (let it = 0; it < (away ? 14 : 8); it++) {
    if (!it && prev) solveArms();
    solid();
    let moved = 0;
    const need = {};
    for (const i of '12') {
      const Q = D['arm' + i] ? { ...D, ...D['arm' + i] } : D;
      need[i] = [0, 0, 0];
      if (Q.h === 'hip' || (Q.h === 'flat' && !D.goblet) || Q.on || Q.touch) continue;
      const E = joints['E' + i], W = joints['W' + i], list = [[mixv(E, W, 0.35), 0.046, 0.75], [mixv(E, W, 0.7), 0.04, 0.9], [W, 0.032, 1], [add(W, hand[i].y, 0.06), 0.03, 1], [add(add(W, hand[i].y, 0.085), hand[i].n, 0.03), 0.034, 1]];
      if (kinds.has('db') && !D.goblet) for (const g of [-0.11, 0.11]) list.push([add(G[i], hand[i].th, g), 0.052, 1]);
      if (D.goblet && i === '1') { const c = mul(add(G[1], G[2]), 0.5); for (const z of [-0.1, 0, 0.1]) list.push([[0, c[1], c[2] + D.goblet + z], z ? 0.082 : 0.03, 1]); }
      if (stick && i === '1') { const c = mul(add(G[1], G[2]), 0.5), w = Math.abs(G[1][0] - c[0]), u = pulleys[1] ? unit(sub(pulleys[1], c)) : X; for (const x of D.handle === 'rope' ? [0] : [0, 0.4, 0.8]) for (const s of [-1, 1]) list.push([add(D.handle === 'rope' ? add(c, u, Math.sqrt(Math.max(0.0049, 0.055 - w * w))) : c, X, s * x * w), 0.024, 1]); }      // the bar between the hands
      if (kinds.has('kb') && i === '1') list.push([add(mul(add(G[1], G[2]), 0.5), hand[1].y, 0.14), 0.095, 1]);
      for (const [p, R, f] of list) { let o = pushOff(p, R, balls, /torso|thigh|calf|head/); if (joined && !away) { const l = Math.hypot(o[1], o[2]), t = len(o); o = t < 1e-6 ? o : l > t * 0.25 ? mul([0, o[1], o[2]], Math.min(2.2, t * t / (l * l))) : [0, -t, 0]; } if (len(o) / f > len(need[i])) need[i] = mul(o, 1 / f); }
    }
    if (away) for (const i of '12') need[i] = mul(unit(val3(away, kk, i === '2' ? 1 : -1)), len(need[i]) * 0.9);
    if (joined) { const m = len(need[1]) > len(need[2]) ? need[1] : need[2]; need[1] = need[2] = m; }
    for (const i of '12') { shift[i] = add(shift[i], need[i], 0.8); moved = Math.max(moved, len(need[i])); }
    if (moved < 0.003) break;
    solveArms();
  }
  if (raw === 'push') return shift;
  solid();
  joints.S = mul(add(joints.S1, joints.S2), 0.5); joints.P = root; joints.N = M[IX.neck_01][1];
  joints.H = point('head', [0, -0.06, 1.6]); joints.top = point('head', [0, -0.03, 1.71]);
  const sc = { want, walk, back, balls, theta, mats: M, joints, grips: G, hand, d, D, k: kk, side, point, map, J3, rack: rackPoint() };
  sc.props = buildProps(sc);
  if (!raw) fitProps(ex, sc);
  return sc;
}

// Both feet side by side: the drawings show the far foot a little behind the near one, only so it can be seen
const EVEN = new Map();
function evenFeet(ex, bad) {
  const key = ex.id + (bad ? '!' : '');
  if (!EVEN.has(key)) EVEN.set(key, (bad ? ['bad'] : [0, 0.5, 1]).every(k => { const { joints: J, ft1, ft2 } = sceneData(ex, k, true); return Math.abs(ft1 - ft2) < 1 && Math.abs(J.F1[0] - J.F2[0]) < 4.6 && Math.abs(J.F1[1] - J.F2[1]) < 2.6; }));
  return EVEN.get(key);
}

// How far the hands move to stay outside the body, for the whole movement: each moment continues from the one
// before and the steps are evened out, so the arms never jump
const SHIFT = new Map();
function shiftTable(ex) {
  const key = ex.id.split('#')[0];
  if (!SHIFT.has(key)) {
    const n = 20, list = []; let prev = null;
    for (let i = 0; i <= n; i++) list.push(prev = pose3D(ex, i / n, false, 'push', prev));
    for (let pass = 0; pass < 2; pass++) { const c = list.map(x => ({ ...x })); for (let i = 1; i < n; i++) for (const s of '12') list[i][s] = add(mul(c[i][s], 0.5), add(c[i - 1][s], c[i + 1][s]), 0.25); }
    SHIFT.set(key, list);
  }
  return SHIFT.get(key);
}

// Seats, benches and pads touch the body instead of going into it: each is moved along its thin side by what
// the whole movement needs. Rollers rest against the leg they push.
const FIT = new Map();
const axisOf = b => { const i = b.size.indexOf(Math.min(...b.size)); return [b.R[0][i], b.R[1][i], b.R[2][i], b.size[i] / 2, i]; };
function pressIn(b, balls) {
  const [x, y, z, half, i] = axisOf(b), n = [x, y, z], R = b.R, SOFT = 0.012;
  const up = [0, 0], down = [0, 0];
  for (const [c, rad, part] of balls) {
    if (/uarm/.test(part)) continue;
    const d = sub(c, b.c), loc = [0, 1, 2].map(j => R[0][j] * d[0] + R[1][j] * d[1] + R[2][j] * d[2]);
    const o = [0, 1, 2].filter(j => j !== i).map(j => Math.max(0, Math.abs(loc[j]) - b.size[j] / 2)), e = Math.hypot(...o);
    if (e >= rad) continue;
    const reach = Math.sqrt(rad * rad - e * e) - SOFT, g = half + reach - Math.abs(loc[i]);
    if (g > 0) { const w = /torso|thigh/.test(part) ? 0 : 1; if (loc[i] >= 0) up[w] = Math.max(up[w], g); else down[w] = Math.max(down[w], g); }
  }
  return { n, up, down };
}
function fitProps(ex, sc) {
  const key = ex.id.split('#')[0];
  if (!FIT.has(key)) {
    const all = [0, 0.25, 0.5, 0.75, 1].map(k => pose3D(ex, k, false, true)), move = [];
    all[0].props.forEach((p, i) => {
      if (p.k !== 'box' || p.m === 'mat' || p.m === 'frame' || p.hold) return;
      const a = [0, 0], b = [0, 0];
      for (const s of all) { const q = pressIn(s.props[i], s.balls); for (const w of [0, 1]) { a[w] = Math.max(a[w], q.up[w]); b[w] = Math.max(b[w], q.down[w]); } }
      if (all[0].D.plate?.includes(p.src)) {                // a plate or box under the feet: exactly at the soles
        const [x, y, z, half, ax] = axisOf(p), n = [x, y, z], s0 = all[0], g = [];
        for (const s of ['l', 'r']) for (const [bn, v] of [['ball_', [0.175, -0.14, 0]], ['foot_', [0.175, 0.012, 0]]]) {
          if (bn === 'foot_' && s0.D.pin) continue;
          const q = sub(s0.point(bn + s, [s === 'l' ? v[0] : -v[0], v[1], v[2]]), p.c), o = [0, 1, 2].map(j => Math.abs(p.R[0][j] * q[0] + p.R[1][j] * q[1] + p.R[2][j] * q[2]) - p.size[j] / 2);
          if (o.every((e, j) => j === ax || e < 0.03) && Math.abs(dot(q, n)) < 0.2) g.push(dot(q, n));
        }
        if (g.length) { const up = dot(sub(mul(add(s0.joints.K1, s0.joints.K2), 0.5), p.c), n) > 0 ? 1 : -1; move[i] = up * (Math.min(...g.map(e => e * up)) - half); return; }
      }
      const w = p.rides ? 2 : a[0] + b[0] > 0.002 ? 0 : 1;
      if (w === 2) { a[2] = Math.max(...a); b[2] = Math.max(...b); }
      move[i] = all[0].D.nofit?.includes(p.src) ? 0 : a[w] >= b[w] ? -a[w] : b[w];                        // body on the upper side: the pad goes down, and the other way round
    });
    FIT.set(key, move);
  }
  const move = FIT.get(key);
  sc.props.forEach((p, i) => {
    if (p.k === 'box' && move[i]) p.c = add(p.c, axisOf(p).slice(0, 3), move[i]);
    if (p.k === 'cyl' && p.roll) {
      const c = mul(add(p.a, p.b), 0.5);
      let o = [0, 0, 0];
      for (let it = 0; it < 4; it++) { let best = 0.002, v = null; for (const [q, R, part] of sc.balls) { if (!/calf|foot|thigh|torso|uarm/.test(part)) continue; const d = sub(add(c, o), q); if (sc.side) d[0] = 0; const l = len(d), g = R + p.r - 0.006 - l; if (g > best && l > 1e-5) { best = g; v = mul(d, 1 / l); } } if (!v) break; o = add(o, v, best); }
      p.a = add(p.a, o); p.b = add(p.b, o);
    }
  });
}

// ---------- equipment ----------
// Shapes: { k: 'box', c, size, R, m, b } | { k: 'cyl', a, b, r, m, v } | { k: 'ball', c, r, m }
export const MATERIALS = {
  metal: { c: [0.42, 0.45, 0.5], rough: 0.32, metal: 0.75 }, dark: { c: [0.035, 0.04, 0.05], rough: 0.55, metal: 0 },
  frame: { c: [0.09, 0.1, 0.12], rough: 0.4, metal: 0.5 }, plate: { c: [0.06, 0.065, 0.075], rough: 0.45, metal: 0.2 },
  steel: { c: [0.62, 0.64, 0.67], rough: 0.24, metal: 0.85 }, knurl: { c: [0.4, 0.42, 0.45], rough: 0.5, metal: 0.8 }, rubber: { c: [0.028, 0.03, 0.036], rough: 0.62, metal: 0 }, rope: { c: [0.1, 0.105, 0.12], rough: 0.85, metal: 0 }, rope2: { c: [0.05, 0.053, 0.062], rough: 0.85, metal: 0 },
  wall: { c: [0.3, 0.32, 0.36], rough: 0.9, metal: 0 }, foam: { c: [0.42, 0.3, 0.5], rough: 0.85, metal: 0 }, wood: { c: [0.5, 0.32, 0.17], rough: 0.6, metal: 0 },
  cable: { c: [0.6, 0.62, 0.66], rough: 0.3, metal: 0.8 }, band: { c: [0.15, 0.7, 0.45], rough: 0.5, metal: 0 }, strap: { c: [0.3, 0.32, 0.36], rough: 0.7, metal: 0 }, pad: { c: [0.035, 0.04, 0.05], rough: 0.5, metal: 0 }, belt: { c: [0.012, 0.013, 0.016], rough: 0.9, metal: 0 }, screen: { c: [0.05, 0.28, 0.42], rough: 0.2, metal: 0 }, weight: { c: [0.075, 0.08, 0.095], rough: 0.5, metal: 0.3 }, print: { c: [0.13, 0.145, 0.175], rough: 0.9, metal: 0 }, arrow: { c: [0.62, 0.05, 0.05], rough: 0.8, metal: 0 }, mat: { c: [0.05, 0.06, 0.08], rough: 0.8, metal: 0 },
};
function buildProps(sc) {
  const { d, D, side, map, J3, joints: R, grips: G, hand } = sc, out = [], W = 0.34, Y = [0, 1, 0];
  let src = '', rides = false;                      // which part of the drawing it comes from; does it move with a leg
  const box = (c, size, m, b = 0.012, Rm = ID) => { const o = { k: 'box', c, size, R: Rm, m, b, src, rides }; out.push(o); return o; };
  const cyl = (a, b, r, m, v = 28) => out.push({ k: 'cyl', a, b, r, m, v });
  const ball = (c, r, m) => out.push({ k: 'ball', c, r, m });
  const held = HANDLE[D.handle];
  const mid = mul(add(G[1], G[2]), 0.5), hands = side ? [0, mid[1], mid[2]] : mid;
  // 3D point of a prop coordinate; follows the 3D body where the drawing attached it to a joint
  const at = (pr, key) => {
    const j = pr.refs?.[key], p = map(pr[key]);
    if (!j || !J3(j)) return p;
    const real = j[0] === 'W' ? (side ? hands : G[j[1]]) : R[j] || J3(j), b = J3(j);
    return side ? [/[KAT][12]/.test(j) ? real[0] : 0, p[1] + real[1] - b[1], p[2] + real[2] - b[2]] : [p[0] + real[0] - b[0], real[1], p[2] + real[2] - b[2]];
  };
  const tools = { box, cyl, ball, add, sub, mul, unit, frameRot, X, Y, Z, R, G, hand, parts: out, k: sc.k };
  const bar = (c, half, r) => {
    cyl(add(c, X, -half), add(c, X, half), 0.014, 'metal');
    for (const g of [-1, 1]) {
      cyl(add(c, X, g * (half - 0.3)), add(c, X, g * (half - 0.25)), r, 'plate', 40);
      cyl(add(c, X, g * (half - 0.32)), add(c, X, g * (half - 0.3)), 0.03, 'metal');
    }
  };
  const dumbbell = (c, ax) => {
    cyl(add(c, ax, -0.07), add(c, ax, 0.07), 0.015, 'metal');
    for (const g of [-1, 1]) cyl(add(c, ax, g * 0.07), add(c, ax, g * 0.145), 0.052, 'plate', 8);
  };
  for (const [n, pr] of d.props.entries()) {
    const k = pr.k, w = pr.w;
    if (D.noprops?.includes(k) || D.noprops?.includes(k + n)) continue;                   // all parts of a kind, or only number n of the list
    src = k; rides = Object.values(pr.refs || {}).some(j => /^[KA]/.test(j || ''));
    if (k === 'bench') {
      box(add(map([pr.x + w / 2, pr.y + 3.5]), X, D.benchx || 0), side ? [W, w * S, 0.075] : [w * S, W, 0.075], 'dark', 0.022);
      for (const x of [pr.x + 8, pr.x + w - 8]) for (const l of [-0.13, 0.13]) {
        const p = add(map([x, pr.y + 6]), side ? X : Y, l + (D.benchx || 0));
        cyl(p, [p[0], p[1], 0], 0.018, 'frame');
      }
    } else if (k === 'rect') {
      const c = pr.at ? at(pr, 'at') : map([pr.x + w / 2, pr.y + pr.h / 2]), tall = pr.c === 'p2', m = tall && pr.h > 100 ? 'frame' : 'dark';
      if (side) box(c, [tall ? 0.42 : pr.wide ?? W, w * S, pr.h * S], m, 0.014);
      else box(add(c, Y, tall ? 0.16 : 0), [w * S, tall ? 0.07 : W, pr.h * S], m, 0.02);
    } else if (k === 'mat') {
      box(add(map([pr.x + w / 2, FLOOR]), Z, -0.001), side ? [0.72, w * S, 0.012] : [w * S, 0.72, 0.012], 'mat', 0.004);
    } else if (k === 'pad') {
      const a = at(pr, 'a'), b = at(pr, 'b'), l = len(sub(b, a)), r = (w || 8) * S;
      if (l < 1e-4) continue;
      const limb = /^[KA]/.test(pr.refs.a || '');
      if (limb && D.padoff) for (const p of [a, b]) { p[1] += D.padoff[0]; p[2] += D.padoff[1]; }
      if (side) { a[0] = b[0] = D.padx ?? 0; if (D.drop) { a[2] -= D.drop; b[2] -= D.drop; } box(mul(add(a, b), 0.5), [limb ? D.padw ?? 0.4 : D.seatw ?? W, l + r, r], 'dark', 0.02, frameRot(Y, X, sub(b, a), X)); }
      else box(mul(add(a, b), 0.5), [r, D.padd ?? 0.12, l + r], 'dark', 0.02, frameRot(Z, Y, sub(b, a), Y));
    } else if (k === 'line') {
      const a = at(pr, 'a'), b = at(pr, 'b'), r = Math.max((w || 3) * S / 2, 0.014), free = !pr.refs.a && !pr.refs.b;
      const wi = pr.refs.a?.[0] === 'W' && pr.refs.a[1];
      if (side && wi && D.armlines) { const g = G[wi]; cyl([g[0], g[1] - 0.02, g[2] + 0.1], g, r, 'dark'); cyl(g, [g[0] * 0.8, b[1], b[2]], r, 'frame'); cyl([g[0] * 0.8, b[1], b[2]], [0, b[1], b[2]], r, 'frame'); }      // swinging arms of a machine
      else if (side) { const x = free ? D.linex ?? 0 : 0; for (const l of x ? [-x, x] : [0]) cyl([l, a[1], a[2]], [l, b[1], b[2]], r, 'frame'); }
      else if (free) { const c = d.props.filter(p => p.k === 'cable').sort((p, q) => Math.abs(p.from[0] - pr.a[0]) - Math.abs(q.from[0] - pr.a[0]))[0]; sideStack(tools, a[0], 0.1, map(c.from)[2]); }      // a cable machine beside the figure
      else cyl(a, b, r, 'metal');
    } else if (k === 'circ') {
      const j = pr.refs.at, r = (pr.r || 6) * S;
      if (D.hang) cyl([-0.62, hands[1], hands[2]], [0.62, hands[1], hands[2]], 0.016, 'metal');
      else if (j && j[0] === 'W' && held) continue;
      else if (j && j[0] === 'W' && (pr.r || 6) < 5) {
        cyl(add(hands, X, -(D.barhalf ?? 0.25)), add(hands, X, D.barhalf ?? 0.25), 0.015, 'metal');
      } else {
        const c = at(pr, 'at'), h = D.roller ?? 0.2;
        if (side) { c[0] = 0; cyl(add(c, X, -h), add(c, X, h), r, 'dark'); } else cyl(add(c, Y, -0.1), add(c, Y, 0.1), r, 'dark');
        if (j && /^[KA]|^\{?seg/.test(j) || pr.refs.at === 'S1' || pr.refs.at === 'S2' || pr.refs.at === 'S') out[out.length - 1].roll = true;
      }
    } else if (k === 'stack') {
      const front = pr.x > CX;                       // in front of the figure or behind it
      cableStack(tools, map([front ? pr.x + 2 : pr.x + 16, 0])[1], pr.h * S, front ? -1 : 1);
    } else if (k === 'bar') {
      const c = sc.rack || at(pr, 'at'), small = (pr.r || 17) < 15;
      bar([0, c[1], c[2]], small ? 0.62 : 1.0, (pr.r || 17) * S * (small ? 0.9 : 1.15));
    } else if (k === 'barF') {
      bar(sc.rack || hands, D.barhalf ?? 1.0, 17 * S * 1.15);
    } else if (k === 'db') {
      if (D.goblet) {                                  // one dumbbell held upright in both hands
        const c = add([0, mid[1], mid[2]], Z, D.goblet);
        cyl(add(c, Z, -0.08), add(c, Z, 0.08), 0.018, 'metal');
        for (const g of [-1, 1]) cyl(add(c, Z, g * 0.065), add(c, Z, g * 0.14), 0.08, 'plate', 8);
      } else for (const i of D.one ? [D.one] : side ? [1, 2] : [pr.refs.at?.[1] || 1]) dumbbell(G[i], hand[i].th);
    } else if (k === 'kb') {
      const dn = unit(add(hand[1].y, hand[2].y));
      cyl(add(hands, X, -0.055), add(hands, X, 0.055), 0.015, 'plate');
      for (const g of [-1, 1]) cyl(add(hands, X, g * 0.055), add(add(hands, X, g * 0.045), dn, 0.07), 0.014, 'plate');
      ball(add(hands, dn, 0.14), 0.095, 'plate');
    } else if (k === 'handle') {
      if (held) continue;
      if (D.barhalf) cyl(add(hands, X, -D.barhalf), add(hands, X, D.barhalf), 0.015, 'metal');
      else for (const i of D.one ? [D.one] : side ? [1, 2] : [pr.refs.at?.[1] || 1]) cyl(add(G[i], hand[i].th, -0.065), add(G[i], hand[i].th, 0.065), 0.016, 'dark');
      if (D.levers) for (const i of [1, 2]) cyl(G[i], val3(D.levers, sc.k, i === 2 ? 1 : -1), 0.018, 'frame');     // arms of a machine
    } else if (k === 'wheel') {
      cyl(add(hands, X, -0.03), add(hands, X, 0.03), (pr.r || 9) * S, 'dark', 36);
      cyl(add(hands, X, -0.19), add(hands, X, 0.19), 0.014, 'metal');
    } else if (k === 'cable') {
      const a = map(pr.from), j = pr.refs.to || '';
      if (!side) a[1] = 0.1;
      const ends = j[0] !== 'W' ? [at(pr, 'to')] : !side ? [G[j[1]]] : [D.one ? G[D.one] : hands];
      if (side && j[0] !== 'W') a[0] = ends[0][0];
      if (held && j[0] === 'W') { const i = +j[1]; held({ ...tools, p: a, pulley: () => a, hands: [D.one || i], shared: D.shared, knob: D.knob, only: D.handle === 'rope' && D.one, reach: D.reach }); }
      else for (const e of ends) cyl(a, e, 0.004, 'cable', 8);
      cyl(add(a, side ? X : Y, -0.025), add(a, side ? X : Y, 0.025), 0.04, 'frame');
    } else if (k === 'band') {
      const pt = key => (pr.refs[key]?.[0] === 'W' ? G[pr.refs[key][1]] : at(pr, key)), a = pt('a'), b = pt('b');
      if (pr.refs.a[0] === 'K') {                          // a loop around both legs, just above the knees
        const c = [1, 2].map(i => add(R['K' + i], sub(R['P' + i], R['K' + i]), 0.2)), ax = [1, 2].map(i => unit(sub(R['P' + i], R['K' + i]))), u = unit(sub(c[1], c[0])), loop = [];
        for (const i of [0, 1]) { const o = unit(perp(u, ax[i])), f = unit(cross(ax[i], o)), q = add(c[i], f, 0.012 * (f[1] < 0 ? 1 : -1)); for (let j = 0; j <= 12; j++) { const t = (i ? -90 : 90) * RAD + j * 15 * RAD; loop.push([add(add(q, o, Math.cos(t) * 0.07), f, Math.sin(t) * 0.073), ax[i]]); } }
        loop.forEach(([p, up], i) => { const [q, up2] = loop[(i + 1) % loop.length], l = sub(q, p); if (len(l) > 1e-4) box(mul(add(p, q), 0.5), [len(l) + 0.004, 0.005, 0.05], 'band', 0.002, frameRot(X, Z, l, add(up, up2))).hold = true; });
      }
      else cyl(a, b, 0.009, 'band', 10);
    }
  }
  src = 'extra'; rides = false;
  // a handle in hand i, and a rod from it to a point of the machine
  const grip = (i, to, l = 0.07) => { const a = add(G[i], hand[i].th, l), b = add(G[i], hand[i].th, -l), n = to && (len(sub(a, to)) < len(sub(b, to)) ? a : b); cyl(a, b, 0.016, 'dark'); if (to) cyl(n, to, 0.013, 'frame'); };
  // a pedal or foot rest under one foot; gives back its middle
  const pedal = (i, l = 0.26, w = 0.12, at = -0.07) => {
    const s = SIDE[i], x = i === 2 || i === '2' ? 0.175 : -0.175, o = sc.point('foot_' + s, [x, at, 0]), y = sub(sc.point('foot_' + s, [x, at + 1, 0]), o), z = sub(sc.point('foot_' + s, [x, at, 1]), o), c = add(o, z, -0.013);
    box(c, [w, l, 0.026], 'dark', 0.008, frameRot(Y, Z, y, z)).hold = true;
    return c;
  };
  D.extra?.({ walk: sc.walk, pedal, grip, back: sc.back, parts: out, box, cyl, ball, bar, dumbbell, G, R, hand, hands, k: sc.k, theta: sc.theta, S, map, add, sub, mul, unit, point: sc.point, frameRot, X, Y, Z });
  return out.filter(p => p.k !== 'cyl' || len(sub(p.a, p.b)) > 1e-4);
}

// ---------- camera ----------
const BACK_PARTS = new Set(['midback', 'lats', 'lowback', 'traps']);
// Where to look from: yaw 0 = straight from the front, 90 = from the body's right side, 180 = from behind
export function cameraFor(ex, hl = []) {
  const D = detailFor(ex), side = (D.fig || ex.fig).v !== 'front';
  const behind = hl.some(p => BACK_PARTS.has(p)) && !hl.includes('chest') && !hl.includes('abs');
  return { yaw: D.yaw ?? (side ? 62 : behind ? 160 : 20), pitch: D.pitch ?? 9 };
}
export const camDir = (yaw, pitch) => { const a = yaw * RAD, p = pitch * RAD; return [-Math.sin(a) * Math.cos(p), -Math.cos(a) * Math.cos(p), Math.sin(p)]; };
export const camAxes = dir => { const right = unit(cross(Z, dir)); return { right, up: cross(dir, right) }; };
// Centre, and visible height in metres, of what must stay in the picture over the whole movement
export function frameOf(ex, dir, aspect = 4 / 3, list = [0, 0.25, 0.5, 0.75, 1]) {
  const { right, up } = camAxes(dir);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z = 0, n = 0;
  const take = (p, r) => { const a = dot(p, right), b = dot(p, up); x0 = Math.min(x0, a - r); x1 = Math.max(x1, a + r); y0 = Math.min(y0, b - r); y1 = Math.max(y1, b + r); z += dot(p, dir); n++; };
  for (const k of list) {
    const s = pose3D(ex, k);
    for (const [j, p] of Object.entries(s.joints)) take(p, j[0] === 'P' ? 0.14 : 0.09);
    take(s.grips[1], 0.1); take(s.grips[2], 0.1);
    for (const p of s.props) {
      if (p.k === 'cyl' && p.show) { take(p.a, p.r); take(p.b, p.r); } else if (p.k === 'cyl' && p.m === 'plate') { take(p.a, p.r * 0.8); take(p.b, p.r * 0.8); } else if (p.k === 'ball') take(p.c, p.r);
      else if (p.k === 'box' && (p.m === 'dark' || p.show)) take(p.c, p.show || 0.12);
    }
  }
  return { c: add(add(mul(right, (x0 + x1) / 2), up, (y0 + y1) / 2 + (detailFor(ex).rise || 0)), dir, z / n), h: Math.max(y1 - y0, (x1 - x0) / aspect) * 1.1 * (detailFor(ex).fit || (detailFor(ex).body ? 1.08 : 1)) };
}
// Spots to zoom in on at moment k: the target muscles, the hands, the feet
export function focusPoints(sc, hl = []) {
  const J = sc.joints, m = (...p) => mul(p.reduce((a, b) => add(a, b), [0, 0, 0]), 1 / p.length), mid = u => mixv(J.P, J.N, u);
  const part = { thigh: () => m(J.K1, J.K2, J.P1, J.P2), shin: () => m(J.K1, J.A1, J.K2, J.A2), glute: () => J.P, ua: () => m(J.S1, J.E1, J.S2, J.E2), fa: () => m(J.E1, J.W1, J.E2, J.W2), chest: () => mid(0.75), abs: () => mid(0.35), obl: () => mid(0.35), lats: () => mid(0.6), midback: () => mid(0.75), lowback: () => mid(0.2), traps: () => mid(0.95), delt: () => J.S };
  const ps = hl.filter(p => part[p]).map(p => part[p]());
  return {
    target: { c: ps.length ? m(...ps) : mid(0.5), h: 0.8 },
    grip: { c: m(sc.grips[1], sc.grips[2]), h: Math.max(0.42, len(sub(sc.grips[1], sc.grips[2])) * 0.85 + 0.22) },
    feet: { c: m(J.A1, J.A2, J.A1, J.A2, J.K1, J.K2), h: Math.max(0.75, len(sub(J.A1, J.A2)) * 0.85 + 0.45) },
  };
}

// ---------- mesh ----------
export function readBody(buf) {
  const [nv, nf, np] = new Uint32Array(buf, 0, 3);
  let o = 16;
  const take = (T, n) => { const a = new T(buf, o, n); o += n * T.BYTES_PER_ELEMENT; return a; };
  const pos16 = take(Int16Array, nv * 3), quads = take(Uint16Array, nf * 4), idx = take(Uint8Array, nv * 4), wgt = take(Uint8Array, nv * 4), masks = take(Uint8Array, nv * np);
  const pos = Float32Array.from(pos16, v => v / 16000), tw = new Float32Array(nv);
  for (let i = 0; i < nv; i++) for (let j = 0; j < 4; j++) {
    const b = idx[i * 4 + j];
    if (wgt[i * 4 + j] > 60 && PAIR_OF[b] >= 0) { tw[i] = twistWeight(b, pos.subarray(i * 3, i * 3 + 3)); break; }
  }
  return { nv, nf, np, pos, quads, idx, wgt, masks, tw };
}
// For the viewer, 3 rows of 4 numbers per bone: p' = R (p - rest head) + head. The extra entries of the
// twisting limbs hold [axis, angle to the other end], [point on the axis].
const TWIST = PAIRS.map(n => { const [b, s] = n.split('_'), u = unit(sub(h0(`${NEXT[b]}_${s}`), h0(n))); return { i: IX[n], u, e: unit(perp([0.3, 1, 0.2], u)) }; });
export function skinRows(mats, out = new Float32Array(N_MATS * 12)) {
  for (let i = 0; i < N_BONES; i++) {
    const [R, p] = mats[i];
    for (let r = 0; r < 3; r++) out.set([R[r][0], R[r][1], R[r][2], p[r] - dot(R[r], H0[i])], i * 12 + r * 4);
  }
  TWIST.forEach(({ i, u, e }, j) => {
    const [R, p] = mats[i], ax = rot(R, u), a = rot(R, e), b = rot(mats[N_BONES + j][0], e);
    const w = Math.atan2(dot(cross(a, b), ax), dot(a, b));
    out.set([...ax, j < 2 ? w * 0.8 : w, ...p, 0, 0, 0, 0, 0], (N_BONES + j) * 12);       // the shoulder takes a part of the arm's twist
  });
  return out;
}
// The camera for a close-up of the hands. view: [moment, turn, height angle, visible height, hand (none = both)]
export function gripCam(ex, [k, yaw, pitch, h, i]) {
  const G = pose3D(ex, k).grips;
  return { c: i ? G[i] : mul(add(G[1], G[2]), 0.5), h, yaw, pitch };
}
