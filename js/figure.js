// Exercise poses as a flat stick figure; body3d.js turns them into the 3D figure.
// A pose gives pelvis position P, torso angle t, and targets for hands (W1/W2)
// and ankles (A1/A2) or toes (T1/T2). Arms and legs are solved with 2-bone IK,
// so moving between two poses keeps limb lengths constant and planted feet planted.

export const FLOOR = 164;
const L = { torso: 50, ua: 28, fa: 26, th: 40, sh: 38, foot: 13, footF: 7, head: 13 };
const RAD = Math.PI / 180;
const dir = a => [Math.cos(a * RAD), Math.sin(a * RAD)];
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const mix = (a, b, k) => a + (b - a) * k;
const mix2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const r1 = n => Math.round(n * 10) / 10;

function ik(root, target, a, b, sign) {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const d = Math.hypot(dx, dy) || 0.001;
  const ux = dx / d, uy = dy / d;
  const dc = Math.min(Math.max(d, Math.abs(a - b) + 0.5), a + b - 0.01);
  const c = (a * a + dc * dc - b * b) / (2 * a * dc);
  const A = Math.acos(Math.max(-1, Math.min(1, c))) * sign;
  const ca = Math.cos(A), sa = Math.sin(A);
  const e = [root[0] + a * (ux * ca - uy * sa), root[1] + a * (ux * sa + uy * ca)];
  const tx = target[0] - e[0], ty = target[1] - e[1];
  const tl = Math.hypot(tx, ty) || 1;
  return [e, [e[0] + tx / tl * b, e[1] + ty / tl * b]];
}

// Point references:
//  [x, y]                 absolute
//  'J'                    a joint
//  ['J', dx, dy]          joint + global offset
//  ['J', along, front, 'l'] joint + offset in the torso frame
//  {seg:['K1','A1'], u, v} point along a limb segment (props only)
function norm(r) {
  if (r == null) return null;
  if (typeof r === 'string') return { j: r, dx: 0, dy: 0, l: 0 };
  if (!Array.isArray(r)) return { s: r };
  if (typeof r[0] === 'number') return { abs: r };
  return { j: r[0], dx: r[1] || 0, dy: r[2] || 0, l: r[3] === 'l' ? 1 : 0 };
}
function at(n, J) {
  if (n.abs) return n.abs;
  if (n.s) {
    const a = J[n.s.seg[0]], b = J[n.s.seg[1]];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const u = n.s.u ?? 0.5, v = n.s.v || 0;
    return [a[0] + dx * u - dy / len * v, a[1] + dy * u + dx / len * v];
  }
  const j = J[n.j];
  if (!j) return [0, 0];
  if (n.l) return [j[0] + J.td[0] * n.dx + J.pf[0] * n.dy, j[1] + J.td[1] * n.dx + J.pf[1] * n.dy];
  return [j[0] + n.dx, j[1] + n.dy];
}
const pt = (r, J) => at(norm(r), J);

function torso(p, front) {
  const td = dir(p.t), pf = [-td[1], td[0]];
  const tl = L.torso * p.sc.t;
  const P = p.P;
  const N = add(P, td, tl);
  const S = add(P, td, tl - 6 + p.shr);
  const H = add(N, dir(p.t + p.h), L.head);
  const J = { P, N, S, H, td, pf };
  if (front) {
    J.S1 = add(S, pf, -12); J.S2 = add(S, pf, 12);
    J.P1 = add(P, pf, -7); J.P2 = add(P, pf, 7);
  } else { J.S1 = J.S2 = S; J.P1 = J.P2 = P; }
  return J;
}

// A limb halfway between two poses: the hip/shoulder and knee/elbow angles turn at the same pace, so
// hands and feet travel in arcs like real joints and a straight arm stays straight on the way.
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const near = d => Math.atan2(Math.sin(d), Math.cos(d));
function swing(root, A, B, names, a, b, k) {
  const [r0, m0, e0] = names.map(n => A[n]), [r1_, m1, e1] = names.map(n => B[n]);
  const u0 = ang(r0, m0), u1 = ang(r1_, m1), f0 = near(ang(m0, e0) - u0), f1 = near(ang(m1, e1) - u1);
  const u = u0 + near(u1 - u0) * k, v = u + mix(f0, f1, k);
  return [root[0] + Math.cos(u) * a + Math.cos(v) * b, root[1] + Math.sin(u) * a + Math.sin(v) * b];
}
const sameRef = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const TG = ['W1', 'W2', 'A1', 'A2', 'T1', 'T2'];
function mk(spec, front) {
  const o = { ...spec };
  o.sp = spec.sp || 0; o.h = spec.h || 0; o.shr = spec.shr || 0;
  o.sc = { t: 1, ua: 1, fa: 1, th: 1, sh: 1, ...(spec.sc || {}) };
  o.ft1 = spec.ft1 ?? (front ? 95 : 0);
  o.ft2 = spec.ft2 ?? (front ? 180 - o.ft1 : o.ft1);
  o.eb1 = spec.eb1 ?? 1; o.eb2 = spec.eb2 ?? (front ? -1 : o.eb1);
  o.kb1 = spec.kb1 ?? (front ? 1 : -1); o.kb2 = spec.kb2 ?? (front ? -1 : o.kb1);
  for (const k of TG) o[k] = spec[k] != null ? norm(spec[k]) : null;
  if (!o.W2) o.W2 = o.W1;
  if (!o.A2 && !o.T2) { o.A2 = o.A1; o.T2 = o.T1; }
  o._J = torso(o, front);
  return o;
}

function blend(s, e, k, front) {
  if (k <= 0) return s;
  if (k >= 1) return e;
  const o = { P: mix2(s.P, e.P, k), t: mix(s.t, e.t, k), sc: {} };
  for (const key of ['sp', 'h', 'shr', 'ft1', 'ft2']) o[key] = mix(s[key], e[key], k);
  for (const key of Object.keys(s.sc)) o.sc[key] = mix(s.sc[key], e.sc[key], k);
  for (const key of ['eb1', 'eb2', 'kb1', 'kb2']) o[key] = k < 0.5 ? s[key] : e[key];
  o.shr = mix(s.shr, e.shr, k);
  const k0 = k;
  for (const key of TG) {
    const a = s[key], b = e[key];
    k = key[0] === 'W' && s.lag ? Math.max(0, (k0 - s.lag) / (1 - s.lag)) : k0;      // arms that start pulling later (rowing)
    if (!a || !b) { o[key] = a || b; continue; }
    // a hand or foot that stays put (or stays on the same spot of the body) keeps its target; the others swing
    if (!s.line && !sameRef(a, b) && key[0] !== 'T') {
      if (!s._K) { s._K = solve(s, front); e._K = solve(e, front); }
      const i = key[1], arm = key[0] === 'W', J = o._J || (o._J = torso(o, front)), c = o.sc;
      o[key] = { abs: arm ? swing(J['S' + i], s._K, e._K, ['S' + i, 'E' + i, 'W' + i], L.ua * c.ua, L.fa * c.fa, k)
        : swing(J['P' + i], s._K, e._K, ['P' + i, 'K' + i, 'A' + i], L.th * c.th, L.sh * c.sh, k) };
    } else if (a.j && b.j && a.j === b.j && a.l === b.l) o[key] = { j: a.j, l: a.l, dx: mix(a.dx, b.dx, k), dy: mix(a.dy, b.dy, k) };
    else o[key] = { abs: mix2(at(a, s._J), at(b, e._J), k) };
  }
  return o;
}

function solve(p, front) {
  const J = torso(p, front);
  const sc = p.sc;
  const ua = L.ua * sc.ua, fa = L.fa * sc.fa, th = L.th * sc.th, sh = L.sh * sc.sh;
  [J.E1, J.W1] = ik(J.S1, at(p.W1, J), ua, fa, p.eb1);
  [J.E2, J.W2] = ik(J.S2, at(p.W2, J), ua, fa, p.eb2);
  const fl = front ? L.footF : L.foot;
  const foot = (A, T, ft) => A ? at(A, J) : add(at(T, J), dir(ft), -fl);
  [J.K1, J.A1] = ik(J.P1, foot(p.A1, p.T1, p.ft1), th, sh, p.kb1);
  [J.K2, J.A2] = ik(J.P2, foot(p.A2, p.T2, p.ft2), th, sh, p.kb2);
  J.G1 = at(p.W1, J); J.G2 = at(p.W2, J);
  J.F1 = foot(p.A1, p.T1, p.ft1); J.F2 = foot(p.A2, p.T2, p.ft2);      // where the ankles are meant to be, also when the leg is too short
  J.T1 = add(J.A1, dir(p.ft1), fl);
  J.T2 = add(J.A2, dir(p.ft2), fl);
  J.sp = p.sp;
  return J;
}

// ---------- public API ----------
const cache = new Map();
function compile(ex) {
  if (cache.has(ex.id)) return cache.get(ex.id);
  const f = ex.fig, front = f.v === 'front';
  const e = { ...f.s, ...(f.e || {}) };
  const c = { front, s: mk(f.s, front), e: mk(e, front), vb: f.vb || [0, 0, 240, 180] };
  c.s.lag = f.lag || 0;
  c.s.line = f.path === 'line';      // feet or hands pushing a sled on rails: straight path
  if (f.bad) c.bad = mk({ ...(f.bad.from === 's' ? f.s : e), ...f.bad.o }, front);
  cache.set(ex.id, c);
  return c;
}
export function hlFor(ex, MUSCLES) {
  const o = {};
  for (const m of ex.pri) { const p = MUSCLES[m]?.part; if (p) for (const x of p.split(' ')) o[x] = 1; }
  return o;
}
// Joint positions and resolved equipment for one moment of an exercise (k: 0 start … 1 end, or 'bad').
// Used by body3d.js to pose the 3D figure.
const JOINTS = ['P', 'N', 'S', 'H', 'S1', 'S2', 'P1', 'P2', 'E1', 'W1', 'E2', 'W2', 'K1', 'A1', 'T1', 'K2', 'A2', 'T2', 'F1', 'F2', 'G1', 'G2'];
export function sceneData(ex, k, exact = false) {
  const r1 = exact ? n => n : n => Math.round(n * 10) / 10;
  const c = compile(ex);
  const pose = k === 'bad' ? c.bad : blend(c.s, c.e, k, c.front);
  const J = solve(pose, c.front);
  const joints = Object.fromEntries(JOINTS.map(n => [n, J[n].map(r1)]));
  const P = r => (r == null ? r : pt(r, J).map(r1));
  // the joint a point is attached to (W1, A1, K1 …), so the 3D renderer can follow the 3D body
  const jointOf = r => (typeof r === 'string' ? r : Array.isArray(r) && typeof r[0] === 'string' ? r[0] : r && r.seg ? r.seg[0] : null);
  const props = (ex.fig.props || []).map(pr => {
    const o = { ...pr, refs: {} };
    for (const key of ['at', 'a', 'b', 'from', 'to']) if (pr[key] != null) o.refs[key] = jointOf(pr[key]);
    if (pr.k === 'barF') { o.refs.a = jointOf(pr.a || 'W1'); o.refs.b = jointOf(pr.b || 'W2'); }
    if ((pr.k === 'cable' && pr.to == null) || (pr.k === 'handle' && pr.at == null)) o.refs[pr.k === 'cable' ? 'to' : 'at'] = 'W1';
    for (const key of ['at', 'a', 'b', 'from', 'to']) if (pr[key] != null) o[key] = P(pr[key]);
    if (pr.k === 'barF') { o.a = P(pr.a || 'W1'); o.b = P(pr.b || 'W2'); }
    if (pr.k === 'cable' && pr.to == null) o.to = P('W1');
    if (pr.k === 'handle' && pr.at == null) o.at = P('W1');
    return o;
  });
  return { view: c.front ? 'front' : 'side', t: pose.t, sp: pose.sp, h: pose.h, shr: pose.shr, sc: pose.sc, ft1: pose.ft1, ft2: pose.ft2, joints, props, vb: c.vb, nofloor: !!ex.fig.nofloor };
}
